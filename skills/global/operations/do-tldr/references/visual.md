# Visual

Match the form to the structure. Use a shallow file tree or call tree, a flow diagram in Mermaid, or one HTML file for a layout. When the reply does not render Mermaid, draw the flow as a text diagram. Trees and diagrams show names only, no bodies. An HTML file goes outside the repository, and the reply gives its path. The visual comes after the first line, and shows only the region that the change touched. Never show the whole repository or file contents, because the code diff is already on screen. Use the diff form when the tree around the change already exists. Use a plain tree when the tree is new. Do not repeat in prose what the visual shows.

A small picture that belongs in the reply stays here. A picture the user asks for, with words such as visually, show me visually, walk me through it visually, give me some examples, draw it, diagram it, or picture, follows the table. Check that the named skill is installed, then load it and follow it. When it is not installed, stay with the small form in this file and say which skill was missing.

| The picture | Who draws it |
| --- | --- |
| A small inline tree, diff, or text diagram of the change | This skill |
| An architecture, flow, blueprint, or system diagram | `do-diagram-design` if installed. Style it as `do-art` if installed styles a technical diagram: cream paper `#EAE9DF`, bold near-black ink, purple `#4A148C` on the few key parts, teal `#00796B` on the flows, charcoal labels, and color only as an accent |
| A technical object explainer, as a real machine | `anatomy` if installed |
| Generated art, or an infographic | `do-art` if installed, through its matching workflow |
| Examples the user asked for | Concrete worked examples here. Add a picture from this table only when it helps |
| A quick tree or sketch, and the user typed the skill | `do-show-me` if installed. Never fire it on your own |
| The user says illo | `do-illo` if installed. Never fire it on draw, diagram, or picture |

A file split into a module:

```diff
 src/
 ├── commands/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```
