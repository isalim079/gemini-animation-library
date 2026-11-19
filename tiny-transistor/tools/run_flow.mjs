// Task-local server using the repaired MCP code; leaves installed configuration intact.
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.env.FLOW_MCP_PORT='8788';
process.env.FLOW_MCP_HOME=path.join(root,'runtime');
process.env.FLOW_MCP_OUTPUT=path.join(root,'assets');
const {LocalCore}=await import('../../flow-mcp/dist/core.js');
const {startServer}=await import('../../flow-mcp/dist/server.js');
console.log('Task-local Flow MCP:',await startServer(new LocalCore()));
