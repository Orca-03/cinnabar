The search for entries and files should be separate functions.
It seems like the AI coupled them

There might be several bloated functions
The AI didn't reuse shared functionalities but made new ones.
Example: 
    the move_to_recycle_bin.rs might be reused by mutiple modules not just extraction.py
    The search module might have multiple files that should be its own module.
    extract module has so many single file functions that shouldn't be its own files.
    output, search, and extract, are a mess.


extract_terms.py borrowed functions from extraction.py when it should be its own independent thing.

Pretty much all the documentations here is outdated and stale

Search commands in rust should not be in StoryWorkspaceIndex
They should be in a separate folder

