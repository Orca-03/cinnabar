// Refer to Agents.md for code styling.
// Don't get too creative and add features I never asked for. 
// Pause and ask user for permission if you want to add a guard clause that you think is absolutely necessary.

// Send project folder path and files to extract for python
// They must send the specific batch.json and the project file folder.
// Use previously built rust function find id of active batch.
// then use the previously built rust function to get the path of the batch via id.
// then send the path of that batch.json to python
// also get the context of the current active project
// send the path of that too to python

// A python file then recieves the path of those two.
// Gets and read the contents of that batch ID.
// the name of that function is going to be something like parse_batch_id 
// or something better like extract_batch_file_paths
// the function returns the paths of the batch files needed. keeps it in a list made of strings
// Then another function gets the list of strings as a parameter.
// This is going to be extract_batch_contents
// It's going to have some helper function
// extract_file_terms
// which is like a modified extraction.py but targeting that specific file
// the extract.json which would be titled using an id based on date and name of the file.
// it would be sent to rust via a buffer I believe.

// Currently we are here:
// within story_index/extract write the code
// then rust has a function that recieve that file buffer of the run from python
// then using tauri fs create a new file using titled with the file it's extracted from and the date.
// then put it into "runs" or extracted dir, I don't remember
// Make this a command let's call it extract
// And we need unit tests for this.
// run all the functions




