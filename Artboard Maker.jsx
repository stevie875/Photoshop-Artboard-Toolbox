#target photoshop

// Configuration
var DIMENSION_MAPPINGS = {
    "FB": "1200x1200",
    "GMB": "1200x900",
    "VLA": "1200x1200, 920x1200, 1200x628",
    "DDC-Slides": "2000x500, 600x450",
};

var PLACEHOLDER_TEXT = "Input Dimensions: 1200x1200, FB...";

// Utility Functions
function trim(str) {
    return str.replace(/^\s+|\s+$/g, '');
}

// Create the main dialog window
// Create the main dialog window with initial size
var dlg = new Window("dialog", "Photoshop Scripts", undefined, {resizeable: true});
dlg.orientation = "column";
dlg.alignChildren = ["fill", "center"];

// Create a tabbedpanel
var tabbedPanel = dlg.add("tabbedpanel");
tabbedPanel.alignChildren =  ["fill", "center"];
// Store original and large sizes
var originalSize = {
    width: 300,
    height: 250
};

var largeSize = {
    width: 700,
    height: 450
};

// Add tab change handler
tabbedPanel.onChange = function() {
    if (this.selection.text == "SmartSync") {
        // Scale up for SmartSync tab
        dlg.size = largeSize;
        tabbedPanel.minimumSize = [700, 400];

        if (smartSyncUI) {
            smartSyncUI.parentList.size = [350, 350];
            smartSyncUI.targetList.size = [350, 318];
        }
    } else {
        // Scale down for other tabs
        dlg.size = originalSize;
        tabbedPanel.minimumSize = [300, 250];

        if (smartSyncUI) {
            smartSyncUI.parentList.size = [150, 150];
            smartSyncUI.targetList.size = [150, 150];
        }
    }

    // Force layout update
    dlg.layout.layout(true);

    // Additional force resize
    dlg.size = dlg.size;

    // Delay to ensure UI updates
    $.sleep(100);
    dlg.update();
};

// Set initial size
dlg.size = originalSize;
tabbedPanel.minimumSize = [300, 250];

dlg.layout.layout(true);
// Set initial tab selection

// Create the first tab for Artboard Toolbox
var tab1 = tabbedPanel.add("tab", undefined, "Artboard Toolbox");
tab1.alignChildren = "fill";

// Add Artboard Toolbox UI elements to tab1
var toolboxUI = createArtboardToolboxUI(tab1);

// Create the second tab for Artboard Creation
var tab2 = tabbedPanel.add("tab", undefined, "Create Artboards");
tab2.alignChildren = "fill";

// Add Artboard Creation UI elements to tab2
var artboardInput = createArtboardUI(tab2);

// Create the third tab for SmartSync
var tab3 = tabbedPanel.add("tab", undefined, "SmartSync");
tab3.alignChildren = "fill";

// Add SmartSync UI elements to tab3 (lists will be populated after dialog shows)
var smartSyncUI = createSmartSyncUI(tab3);
var smartSyncLoaded = false;



// Function to create the Artboard Toolbox UI
function createArtboardToolboxUI(parent) {
  parent.alignChildren = ["center", "top"];

  var addTextButton = parent.add("radiobutton", undefined, "Add Prefix Text");
     var findReplaceButton = parent.add("radiobutton", undefined, "Artboard Find/Replace");
     var userInputField = parent.add("edittext", undefined, "Prefix Text");
     userInputField.enabled = false;
     userInputField.characters = 30;
     var findTextField = parent.add("edittext", undefined, "Text To Find");
     findTextField.enabled = false;
     findTextField.characters = 30;
     var replaceTextField = parent.add("edittext", undefined, "Replace With");
     replaceTextField.enabled = false;
     replaceTextField.characters = 30;
     var additionalOptionsText = parent.add("statictext", undefined, "Additional Options");
      var checkboxGroup = parent.add("group");
       checkboxGroup.orientation = "row";
       checkboxGroup.alignChildren = ["left", "center"];
       checkboxGroup.spacing = 10;

       var appendDimensionsCheckbox = checkboxGroup.add("checkbox", undefined, "Add dimensions");
       var appendMonthCheckbox = checkboxGroup.add("checkbox", undefined, "Add current month");

            var selectedOnlyCheckbox = parent.add("checkbox", undefined, "Apply to selected artboard only");
            
            // Artboard Cleaner functionality - Add Color options
            var colorGroup = parent.add("group");
            colorGroup.orientation = "row";
            colorGroup.alignChildren = ["left", "center"];
            colorGroup.spacing = 10;
            
            var colorLabel = colorGroup.add("statictext", undefined, "Color Artboards:");
            var addColorCheckbox = colorGroup.add("checkbox", undefined, "By Name");
            var addColorByDimensionCheckbox = colorGroup.add("checkbox", undefined, "By Dimension");
            
            // Ensure only one color option can be checked at a time
            addColorCheckbox.onClick = function() {
                if (this.value && addColorByDimensionCheckbox.value) {
                    addColorByDimensionCheckbox.value = false;
                }
            };
            
            addColorByDimensionCheckbox.onClick = function() {
                if (this.value && addColorCheckbox.value) {
                    addColorCheckbox.value = false;
                }
            };
            
            var unlockLayersCheckbox = parent.add("checkbox", undefined, "Unlock all layers");

    // Set placeholder text and add onFocus event handlers
    userInputField.text = "Prefix Text";
    userInputField.onActivate = function() {
        if (userInputField.text == "Prefix Text") {
            userInputField.text = "";
        }
    };
    userInputField.onDeactivate = function() {
        if (userInputField.text == "") {
            userInputField.text = "Prefix Text";
        }
    };

    findTextField.text = "Text To Find";
    findTextField.onActivate = function() {
        if (findTextField.text == "Text To Find") {
            findTextField.text = "";
        }
    };
    findTextField.onDeactivate = function() {
        if (findTextField.text == "") {
            findTextField.text = "Text To Find";
        }
    };

    replaceTextField.text = "Replace With";
    replaceTextField.onActivate = function() {
        if (replaceTextField.text == "Replace With") {
            replaceTextField.text = "";
        }
    };
    replaceTextField.onDeactivate = function() {
        if (replaceTextField.text == "") {
            replaceTextField.text = "Replace With";
        }
    };

    addTextButton.onClick = function() {
            if (this.value) {
                // If already selected, clicking again will deselect
                if (this._wasChecked) {
                    this.value = false;
                    userInputField.enabled = false;
                    this._wasChecked = false;
                } else {
                    findReplaceButton.value = false;
                    findReplaceButton._wasChecked = false;
                    userInputField.enabled = true;
                    findTextField.enabled = false;
                    replaceTextField.enabled = false;
                    this._wasChecked = true;
                }
            }
        };

        findReplaceButton.onClick = function() {
            if (this.value) {
                // If already selected, clicking again will deselect
                if (this._wasChecked) {
                    this.value = false;
                    findTextField.enabled = false;
                    replaceTextField.enabled = false;
                    this._wasChecked = false;
                } else {
                    addTextButton.value = false;
                    addTextButton._wasChecked = false;
                    userInputField.enabled = false;
                    findTextField.enabled = true;
                    replaceTextField.enabled = true;
                    this._wasChecked = true;
                }
            }
        };

        return {
          addTextButton: addTextButton,
               findReplaceButton: findReplaceButton,
               userInputField: userInputField,
               findTextField: findTextField,
               replaceTextField: replaceTextField,
               appendDimensionsCheckbox: appendDimensionsCheckbox,
               appendMonthCheckbox: appendMonthCheckbox,
               selectedOnlyCheckbox: selectedOnlyCheckbox,
               addColorCheckbox: addColorCheckbox,
               addColorByDimensionCheckbox: addColorByDimensionCheckbox,
               unlockLayersCheckbox: unlockLayersCheckbox
          };
}

// Function to create the Artboard Creation UI
function createArtboardUI(parent) {
    var dimensionsInput = addInputField(parent);
    addPresetButtons(parent, dimensionsInput);
    return dimensionsInput;
}



function createSmartSyncUI(parent) {
 // Create main group
    var mainGroup = parent.add("group");
    mainGroup.orientation = "column";

    // Create list group for two columns
    var listGroup = mainGroup.add("group");
    listGroup.orientation = "row";

    // Create parent list container
    var parentContainer = listGroup.add("group");
    parentContainer.orientation = "column";

    // Add parent header
    var parentHeader = parentContainer.add("statictext", undefined, "Parent Smart Object");
    parentHeader.graphics.font = ScriptUI.newFont("Arial", "BOLD", 12);

    // Create parent list
    var parentList = parentContainer.add("listbox", undefined, [], {
        multiselect: false,
        numberOfColumns: 1,
        showHeaders: false
    });
    parentList.preferredSize = [150, 120];

    // Create target container
    var targetContainer = listGroup.add("group");
    targetContainer.orientation = "column";

    // Add target header
    var targetHeader = targetContainer.add("statictext", undefined, "Smart Objects to Replace");
    targetHeader.graphics.font = ScriptUI.newFont("Arial", "BOLD", 12);

    // Add search box for target list
     var searchBox = targetContainer.add("edittext", undefined, "Filter Objects...");
    searchBox.alignment = ["fill", "top"];
    
    // Add search box behavior
    searchBox.onActivate = function() {
        if (this.text === "Filter Objects...") {
            this.text = "";
        }
    };
    searchBox.onDeactivate = function() {
        if (this.text === "") {
            this.text = "Filter Objects...";
        }
    };

    // Create target list
    var targetList = targetContainer.add("listbox", undefined, [], {
        multiselect: true,
        numberOfColumns: 1,
        showHeaders: false
    });
    targetList.preferredSize = [150, 120];

    // Add search functionality
    searchBox.onChange = function() {
        filterTargetList(parentList, targetList, this.text);
    };
    searchBox.onChanging = function() {
        filterTargetList(parentList, targetList, this.text);
    };

    // Add buttons
    var btnGroup = mainGroup.add("group");
    btnGroup.orientation = "row";
    var breakSyncBtn = btnGroup.add("button", undefined, "Break Sync");
    var createSyncBtn = btnGroup.add("button", undefined, "Create Sync");
    // Add onChange event for parentList
    parentList.onChange = function() {
        updateTargetList(parentList, targetList);
    };

    // Add button handlers
    breakSyncBtn.onClick = function() {
        if (!parentList.selection) {
            alert("Please select a Smart Object to break sync");
            return;
        }

        try {
            var layer = parentList.selection.layerRef;
            app.activeDocument.activeLayer = layer;

            var idMakeCopy = stringIDToTypeID("placedLayerMakeCopy");
            var desc1 = new ActionDescriptor();
            executeAction(idMakeCopy, desc1, DialogModes.NO);

            layer.remove();
            updateLists(parentList, targetList);
        } catch(e) {
            alert("Error breaking sync: " + e);
        }
    };

    createSyncBtn.onClick = function() {
        if (!parentList.selection || !targetList.selection || targetList.selection.length === 0) {
            alert("Please select a parent Smart Object and at least one target Smart Object");
            return;
        }

        var sourceLayer = parentList.selection.layerRef;

        for (var i = 0; i < targetList.selection.length; i++) {
            var targetLayer = targetList.selection[i].layerRef;

            if (targetLayer === sourceLayer) continue;

            try {
                var targetBounds = targetLayer.bounds;
                var targetX = targetBounds[0].value;
                var targetY = targetBounds[1].value;
                var targetWidth = targetBounds[2].value - targetBounds[0].value;
                var targetHeight = targetBounds[3].value - targetBounds[1].value;

                app.activeDocument.activeLayer = sourceLayer;
                var dupLayer = sourceLayer.duplicate(targetLayer, ElementPlacement.PLACEBEFORE);

                dupLayer.translate(-dupLayer.bounds[0].value + targetX, -dupLayer.bounds[1].value + targetY);

                var scaleX = (targetWidth / (dupLayer.bounds[2].value - dupLayer.bounds[0].value)) * 100;
                var scaleY = (targetHeight / (dupLayer.bounds[3].value - dupLayer.bounds[1].value)) * 100;
                dupLayer.resize(scaleX, scaleY, AnchorPosition.TOPLEFT);

                targetLayer.remove();
            } catch(e) {
                alert("Error creating sync for target '" + targetLayer.name + "': " + e);
            }
        }

        updateLists(parentList, targetList);
    };

    // Lists will be populated when SmartSync tab is first accessed

    return {
      parentList: parentList,
        targetList: targetList,
        searchBox: searchBox,
        breakSyncBtn: breakSyncBtn,
        createSyncBtn: createSyncBtn
    };


    
}


// filtering the target list
function filterTargetList(parentList, targetList, searchText) {
    if (searchText === "Search...") return;
    
    targetList.removeAll();
    var doc = app.activeDocument;
    var allLayers = getAllLayers(doc);
    
    for (var i = 0; i < allLayers.length; i++) {
        if (allLayers[i].kind === LayerKind.SMARTOBJECT) {
            // Skip if this layer is the selected parent
            if (parentList.selection && allLayers[i] === parentList.selection.layerRef) {
                continue;
            }
            
            var artboardName = getArtboardName(allLayers[i]);
            var itemName = artboardName === "No Artboard" ? 
                allLayers[i].name : 
                "(" + artboardName + ") " + allLayers[i].name;
            
            // Only add items that match the search text
            if (searchText === "" || itemName.toLowerCase().indexOf(searchText.toLowerCase()) !== -1) {
                var targetItem = targetList.add("item", itemName);
                targetItem.layerRef = allLayers[i];
            }
        }
    }
}


// Add Input Field Function

function addInputField(parent) {
    var group = parent.add("group");
    group.orientation = "column";
    group.alignChildren = ["fill", "center"]; // Change to "fill" for full width
    group.spacing = 5;
    group.margins = 0;

    var input = group.add("edittext");
    input.alignment = ["fill", "center"]; // Add alignment for full width
    input.text = PLACEHOLDER_TEXT;
    input.active = true;

    input.onActivate = function() {
        if (this.text === PLACEHOLDER_TEXT) this.text = "";
    };
    input.onDeactivate = function() {
        if (this.text === "") this.text = PLACEHOLDER_TEXT;
    };

    return input;
}

// Add Preset Buttons Function
function addPresetButtons(parent, input) {
    var group = parent.add("group");
    group.orientation = "row";
    group.alignChildren = ["fill", "center"];
    group.spacing = 5;
    group.margins = 0;

    for (var key in DIMENSION_MAPPINGS) {
        if (DIMENSION_MAPPINGS.hasOwnProperty(key)) {
            var button = group.add("button", undefined, key);
            button.onClick = function() {
                addDimensions(input, this.text);
            };
        }
    }
}

// Add Action Buttons Function
function addActionButtons(parent) {
    var group = parent.add("group");
    group.orientation = "row";
    group.alignChildren = ["fill", "center"];
    group.spacing = 10;
    group.margins = 0;

    var createButton = group.add("button", undefined, "Create");
    var cancelButton = group.add("button", undefined, "Cancel");

    createButton.graphics.cornerRadius = 5;
    cancelButton.graphics.cornerRadius = 5;

    return [createButton, cancelButton];
}

// UI Helpers
function addDimensions(input, dimensions) {
    if (input.text === PLACEHOLDER_TEXT) {
        input.text = dimensions;
    } else if (input.text !== "" && input.text.slice(-1) !== ",") {
        input.text += ", " + dimensions;
    } else {
        input.text += dimensions;
    }
    input.active = true;
}

// Artboard Cleaner Helper Functions
function extractCoreName(name) {
    // Remove month prefixes (jan, feb, mar, etc.)
    var months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    var cleaned = name;
    
    for (var i = 0; i < months.length; i++) {
        var pattern = new RegExp("^" + months[i] + "_", "i");
        cleaned = cleaned.replace(pattern, "");
    }
    
    // Remove dimensions anywhere in the name (e.g., 1200x1200, 1080x1080, etc.)
    // This handles both suffix (_1200x1200) and anywhere else
    cleaned = cleaned.replace(/_\d+x\d+/gi, "");
    
    // Remove any leading/trailing underscores that might be left over
    cleaned = cleaned.replace(/^_+|_+$/g, "");
    
    return cleaned;
}

function setArtboardColor(artboard, colorName) {
    try {
        var ref = new ActionReference();
        ref.putIdentifier(stringIDToTypeID("layer"), artboard.id);
        
        var descSet = new ActionDescriptor();
        descSet.putReference(stringIDToTypeID("null"), ref);
        
        var descColor = new ActionDescriptor();
        descColor.putEnumerated(stringIDToTypeID("color"), stringIDToTypeID("color"), stringIDToTypeID(colorName));
        
        descSet.putObject(stringIDToTypeID("to"), stringIDToTypeID("layer"), descColor);
        
        executeAction(stringIDToTypeID("set"), descSet, DialogModes.NO);
    } catch(e) {
        // Silently fail
    }
}

function moveArtboardToTop(artboard) {
    try {
        var doc = app.activeDocument;
        var layerCount = doc.layers.length;
        
        // Move artboard to the front by duplicating and deleting
        // This is a workaround since the move action doesn't work reliably for artboards
        artboard.move(doc, ElementPlacement.PLACEATBEGINNING);
    } catch(e) {
        // Silently fail if move doesn't work
    }
}

function addColorLayersToArtboards(doc) {
    var artboards = doc.layerSets;

    if (artboards.length === 0) {
        alert("No artboards found in this document.");
        return;
    }

    // Available colors
    var colors = ["red", "orange", "yellow", "green", "blue", "violet", "gray"];
    var colorIndex = 0;
    
    // Group artboards by core name
    var groups = {};
    var groupOrder = [];
    
    for (var i = 0; i < artboards.length; i++) {
        var artboard = artboards[i];
        var coreName = extractCoreName(artboard.name);
        
        if (!groups[coreName]) {
            groups[coreName] = [];
            groupOrder.push(coreName);
        }
        groups[coreName].push(artboard);
    }
    
    // First pass: assign colors
    for (var i = 0; i < groupOrder.length; i++) {
        var groupName = groupOrder[i];
        var groupArtboards = groups[groupName];
        var color = colors[colorIndex % colors.length];
        
        for (var j = 0; j < groupArtboards.length; j++) {
            var artboard = groupArtboards[j];
            setArtboardColor(artboard, color);
        }
        
        colorIndex++;
    }
    
    // Second pass: reorder artboards by moving them to the top in reverse order
    for (var i = groupOrder.length - 1; i >= 0; i--) {
        var groupArtboards = groups[groupOrder[i]];
        for (var j = groupArtboards.length - 1; j >= 0; j--) {
            moveArtboardToTop(groupArtboards[j]);
        }
    }
}

function extractDimensions(name) {
    // Extract dimensions from the end of the artboard name (e.g., "1200x1200")
    var match = name.match(/(\d+x\d+)$/i);
    return match ? match[1] : "unknown";
}

function addColorLayersByDimension(doc) {
    var artboards = doc.layerSets;

    if (artboards.length === 0) {
        alert("No artboards found in this document.");
        return;
    }

    // Available colors
    var colors = ["red", "orange", "yellow", "green", "blue", "violet", "gray"];
    
    // Group artboards by dimensions to assign colors
    var groups = {};
    var groupOrder = [];
    
    for (var i = 0; i < artboards.length; i++) {
        var artboard = artboards[i];
        var dimensions = extractDimensions(artboard.name);
        
        if (!groups[dimensions]) {
            groups[dimensions] = [];
            groupOrder.push(dimensions);
        }
        groups[dimensions].push(artboard);
    }
    
    // Assign colors based on dimension groups (no reordering)
    for (var i = 0; i < groupOrder.length; i++) {
        var groupName = groupOrder[i];
        var groupArtboards = groups[groupName];
        var color = colors[i % colors.length];
        
        for (var j = 0; j < groupArtboards.length; j++) {
            var artboard = groupArtboards[j];
            setArtboardColor(artboard, color);
        }
    }
}

function unlockAllLayers(doc) {
    // Unlock all layers using ActionDescriptor for speed
    try {
        var ref = new ActionReference();
        ref.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
        
        var desc = new ActionDescriptor();
        desc.putReference(stringIDToTypeID("null"), ref);
        desc.putBoolean(stringIDToTypeID("layerLocking"), false);
        
        executeAction(stringIDToTypeID("applyLocking"), desc, DialogModes.NO);
    } catch(e) {
        // Fallback to recursive method
        unlockLayersRecursive(doc);
    }
}

function unlockLayersRecursive(parent) {
    for (var i = 0; i < parent.artLayers.length; i++) {
        try {
            parent.artLayers[i].allLocked = false;
        } catch(e) {}
    }
    
    for (var i = 0; i < parent.layerSets.length; i++) {
        try {
            parent.layerSets[i].allLocked = false;
        } catch(e) {}
        unlockLayersRecursive(parent.layerSets[i]);
    }
}

// Handle OK Button Click for Artboard Toolbox
function runArtboardToolbox(ui) {
    var monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    var currentDate = new Date();
    var currentMonth = monthNames[currentDate.getMonth()];

    // Get layers to process based on selection
    var layersToProcess = [];
    if (ui.selectedOnlyCheckbox.value) {
        // Only process selected artboard
        if (app.activeDocument.activeLayer.typename === "LayerSet") {
            layersToProcess.push(app.activeDocument.activeLayer);
        }
    } else {
        // Process all artboards
        for (var i = 0; i < app.activeDocument.layerSets.length; i++) {
            layersToProcess.push(app.activeDocument.layerSets[i]);
        }
    }

    // Process the layers
    for (var i = 0; i < layersToProcess.length; i++) {
        var currentLayer = layersToProcess[i];
        var originalName = currentLayer.name;
        var newName = originalName;

        // Handle adding prefix text
        if (ui.addTextButton.value) {
            var userInput = ui.userInputField.text;
            if (userInput !== "" && userInput !== "Prefix Text") {
                newName = userInput + "_" + newName;
            }
        }

        // Handle adding artboard dimensions
        if (ui.appendDimensionsCheckbox.value) {
            var artboardDimensions = getArtboardDimensions(currentLayer);
            if (newName.indexOf(artboardDimensions) === -1) {
                newName += "_" + artboardDimensions;
            }
        }

        // Handle adding current month prefix
        if (ui.appendMonthCheckbox.value) {
            if (newName.indexOf(currentMonth + "_") !== 0) {
                newName = currentMonth + "_" + newName;
            }
        }

        // Update the layer name only if it has changed
        if (newName !== originalName) {
            currentLayer.name = newName;
        }
    }

    // Handle find and replace functionality
    if (ui.findReplaceButton.value) {
        var findText = ui.findTextField.text;
        var replaceText = ui.replaceTextField.text;
        if (findText !== "" && replaceText !== "" &&
            findText !== "Text To Find" && replaceText !== "Replace With") {

            for (var i = 0; i < layersToProcess.length; i++) {
                var currentLayer = layersToProcess[i];
                currentLayer.name = currentLayer.name.replace(findText, replaceText);
            }
        }
    }

    // Handle unlock all layers functionality
    if (ui.unlockLayersCheckbox.value) {
        unlockAllLayers(app.activeDocument);
    }
    
    // Handle add color to artboards functionality
    if (ui.addColorCheckbox.value) {
        addColorLayersToArtboards(app.activeDocument);
    }
    
    // Handle add color by dimension functionality
    if (ui.addColorByDimensionCheckbox.value) {
        addColorLayersByDimension(app.activeDocument);
    }

    // Collapse all layer groups in the Layers panel
    var idcollapseAllGroupsEvent = stringIDToTypeID("collapseAllGroupsEvent");
    var desc = new ActionDescriptor();
    executeAction(idcollapseAllGroupsEvent, desc, DialogModes.NO);
}

// Handle OK Button Click for Artboard Creation
function onCreateClick(input, dialog) {
    try {
        if (input.text === PLACEHOLDER_TEXT) {
            alert("Please enter dimensions or select preset buttons.");
            return;
        }
        var dimensionsList = parseDimensionsList(input.text);
        if (dimensionsList.length > 0) {
            createArtboards(dimensionsList);
            dialog.close();
        } else {
            alert("Invalid dimensions. Please use format WxH, WxH, ... or keywords FB, GMB, VLA");
        }
    } catch (e) {
        alert("Error: " + e.message);
    }
}

// Parsing Functions
function parseDimensionsList(input) {
    var items = input.split(/[\s,\[\]&]+|\s+and\s+/);
    var result = [];
    for (var i = 0; i < items.length; i++) {
        var item = trim(items[i]);
        if (DIMENSION_MAPPINGS[item]) {
            var mappedItems = DIMENSION_MAPPINGS[item].split(',');
            for (var j = 0; j < mappedItems.length; j++) {
                var dimensions = parseDimensions(trim(mappedItems[j]));
                if (dimensions) {
                    result.push(dimensions);
                }
            }
        } else {
            var dimensions = parseDimensions(item);
            if (dimensions) {
                result.push(dimensions);
            }
        }
    }
    return result;
}

function parseDimensions(input) {
    var match = input.match(/^(\d+)x(\d+)$/i);
    return match ? { width: parseInt(match[1]), height: parseInt(match[2]) } : null;
}

// Artboard Creation
function createArtboards(dimensionsList) {
    if (!app.documents.length) {
        alert("No active document. Please open a document first.");
        return;
    }

    var doc = app.activeDocument;
    var createdArtboards = [];
    var offsetX = 0;
    var offsetY = 0;
    var maxHeight = 0;

    for (var i = 0; i < dimensionsList.length; i++) {
        var dimensions = dimensionsList[i];
        var artboardName = dimensions.width + "x" + dimensions.height;
        createSingleArtboard(doc, dimensions, offsetX, offsetY, artboardName);
        createdArtboards.push(artboardName);

        // Update offsets for next artboard
        offsetX += dimensions.width + 20;
        maxHeight = Math.max(maxHeight, dimensions.height);

        // Start a new row if necessary
        if (i < dimensionsList.length - 1 && offsetX + dimensionsList[i + 1].width > doc.width) {
            offsetX = 0;
            offsetY += maxHeight + 20;
            maxHeight = 0;
        }
    }


}

function createSingleArtboard(doc, dimensions, offsetX, offsetY, name) {
    var idMk = charIDToTypeID("Mk  ");
    var desc = new ActionDescriptor();
    var idnull = charIDToTypeID("null");
    var ref = new ActionReference();
    ref.putClass(stringIDToTypeID("artboardSection"));
    desc.putReference(idnull, ref);
    desc.putInteger(stringIDToTypeID("layerSectionStart"), 5);
    desc.putInteger(stringIDToTypeID("layerSectionEnd"), 6);
    desc.putString(charIDToTypeID("Nm  "), "Artboard");

    var artboardRect = new ActionDescriptor();
    artboardRect.putDouble(charIDToTypeID("Top "), offsetY);
    artboardRect.putDouble(charIDToTypeID("Left"), offsetX);
    artboardRect.putDouble(charIDToTypeID("Btom"), offsetY + dimensions.height);
    artboardRect.putDouble(charIDToTypeID("Rght"), offsetX + dimensions.width);

    desc.putObject(stringIDToTypeID("artboardRect"), stringIDToTypeID("classFloatRect"), artboardRect);
    executeAction(idMk, desc, DialogModes.NO);

    // Rename the artboard
    var idsetd = charIDToTypeID("setd");
    var desc2 = new ActionDescriptor();
    var ref2 = new ActionReference();
    ref2.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
    desc2.putReference(idnull, ref2);
    var descLyr = new ActionDescriptor();
    descLyr.putString(charIDToTypeID("Nm  "), name);
    desc2.putObject(charIDToTypeID("T   "), charIDToTypeID("Lyr "), descLyr);
    executeAction(idsetd, desc2, DialogModes.NO);
}

// Function to get the dimensions of the artboard
function getArtboardDimensions(layer) {
    var ab = artboard_rectangle(layer);
    var aW = ab[2] - ab[0];
    var aH = ab[3] - ab[1];
    return aW + "x" + aH;
}

// Function to get the artboard rectangle
function artboard_rectangle(layer) {
    try {
        var r = new ActionReference();
        r.putProperty(stringIDToTypeID("property"), stringIDToTypeID("artboard"));
        if (layer) r.putIdentifier(stringIDToTypeID("layer"), layer.id);
        else r.putEnumerated(stringIDToTypeID("layer"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
        var d = executeActionGet(r).getObjectValue(stringIDToTypeID("artboard")).getObjectValue(stringIDToTypeID("artboardRect"));
        var bounds = new Array();
        bounds[0] = d.getUnitDoubleValue(stringIDToTypeID("left"));
        bounds[1] = d.getUnitDoubleValue(stringIDToTypeID("top"));
        bounds[2] = d.getUnitDoubleValue(stringIDToTypeID("right"));
        bounds[3] = d.getUnitDoubleValue(stringIDToTypeID("bottom"));
        return bounds;
    } catch (e) {
        alert(e);
    }
}


function getAllLayers(doc, allLayers) {
    if (!allLayers) allLayers = [];

    for (var i = 0; i < doc.layers.length; i++) {
        var layer = doc.layers[i];
        if (layer.typename === "LayerSet") {
            getAllLayers(layer, allLayers);
        } else {
            allLayers.push(layer);
        }
    }
    return allLayers;
}

function updateLists(parentList, targetList) {
    parentList.removeAll();
    var doc = app.activeDocument;
    var allLayers = getAllLayers(doc);
    var activeLayer = app.activeDocument.activeLayer;
    var selectedIndex = -1;

    for (var i = 0; i < allLayers.length; i++) {
        if (allLayers[i].kind === LayerKind.SMARTOBJECT) {
            var artboardName = getArtboardName(allLayers[i]);
            var itemName = artboardName === "No Artboard" ?
                allLayers[i].name :
                "(" + artboardName + ") " + allLayers[i].name;

            var parentItem = parentList.add("item", itemName);
            parentItem.layerRef = allLayers[i];

            // Check if this is the active layer
            if (allLayers[i] === activeLayer) {
                selectedIndex = parentList.items.length - 1;
            }
        }
    }

    // Select the active layer in the list if it was found
    if (selectedIndex >= 0) {
        parentList.selection = parentList.items[selectedIndex];
    }

    // Update target list after parent list is populated
    updateTargetList(parentList, targetList);
}

function updateTargetList(parentList, targetList) {
    // Reset search box if it exists
    if (smartSyncUI && smartSyncUI.searchBox) {
        smartSyncUI.searchBox.text = "Filter Objects...";
    }
    
    targetList.removeAll();
    var doc = app.activeDocument;
    var allLayers = getAllLayers(doc);
    
    for (var i = 0; i < allLayers.length; i++) {
        if (allLayers[i].kind === LayerKind.SMARTOBJECT) {
            if (parentList.selection && allLayers[i] === parentList.selection.layerRef) {
                continue;
            }
            
            var artboardName = getArtboardName(allLayers[i]);
            var itemName = artboardName === "No Artboard" ? 
                allLayers[i].name : 
                "(" + artboardName + ") " + allLayers[i].name;
            
            var targetItem = targetList.add("item", itemName);
            targetItem.layerRef = allLayers[i];
        }
    }
}

function getArtboardName(layer) {
    var parent = layer.parent;

    // Loop through all artboards in the document
    for (var i = 0; i < app.activeDocument.layerSets.length; i++) {
        var artboard = app.activeDocument.layerSets[i];

        // Check if this artboard is a parent of our layer
        var currentParent = parent;
        while (currentParent) {
            if (currentParent === artboard) {
                return artboard.name;
            }
            currentParent = currentParent.parent;
        }
    }

    return "No Artboard";
}



// Add buttons at the bottom of the dialog

var btnGroup = dlg.add("group");
btnGroup.orientation = "row";
btnGroup.alignment = "center";
btnGroup.spacing = 10;
btnGroup.margins = [0, 5, 0, 5]; // Add margins to adjust vertical position
var okBtn = btnGroup.add("button", undefined, "OK");
var cancelBtn = btnGroup.add("button", undefined, "Cancel");

okBtn.onClick = function() {
    if (tabbedPanel.selection.text == "Artboard Toolbox") {
        runArtboardToolbox(toolboxUI);
        dlg.close();
    } else if (tabbedPanel.selection.text == "Create Artboards") {
        onCreateClick(artboardInput, dlg);
        // Note: don't need dlg.close() here as onCreateClick already includes it
    } else if (tabbedPanel.selection.text == "SmartSync") {
        // Lists should already be loaded when tab was accessed
        dlg.close();
    }
}

cancelBtn.onClick = function() {
    dlg.close();
}

// Show the dialog
tabbedPanel.selection = 0;  // Select the first tab

// Store original onChange handler
var originalOnChange = tabbedPanel.onChange;

// Override onChange to load SmartSync lists on first access
tabbedPanel.onChange = function() {
    originalOnChange.call(this);
    
    // Load SmartSync lists on first access to the SmartSync tab
    if (this.selection.text == "SmartSync" && !smartSyncLoaded) {
        smartSyncLoaded = true;
        updateLists(smartSyncUI.parentList, smartSyncUI.targetList);
    }
};

dlg.show();
