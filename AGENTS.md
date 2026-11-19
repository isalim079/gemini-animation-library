# Video exports

Save final output videos and delivery assets in a workspace-root date folder using
`dd-mmm-yy`, with lowercase English month names, for example
`19-nov-26/The_Tiny_Transistor.mp4`. Use the local export date. Keep source files,
generated inputs, and temporary renders in their project folders. Date folders
are ignored by Git. For Tiny Transistor, use `tools/export_paths.py` so rendering
and verification select the same output path.
