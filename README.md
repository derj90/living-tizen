# Living for TizenBrew

Install once using Add GitHub Module: `derj90/living-tizen@v0.3.0`.
This fixed bootstrap checks the public stable manifest on each open and loads release-tagged JavaScript through TizenBrew's local module proxy. It preserves local storage and the module identity. The base UI shell and bundled 0.3.0 recovery remain pinned. Release tags must never be moved. Publish new compatible living.js in a new version tag first, verify CDN delivery, then update channel.json on main. No personal data or credentials are stored in the repo.

Settings: Update clears any recovery pin and reloads; Previous version pins last known successful release or bundled baseline. Recovery is automatic on script load failure or pre-ready timeout; does not guarantee recovery from every runtime fault. Back/Red work while the bootstrap loads. TizenBrew settings changes are requests without acknowledgement. TV boot is distinct from TizenBrew autolaunch. Verify on actual TV.

## 0.4.0
Local inline SVG brand-style artwork and redesigned tiles, no remote icon services. All previous update, navigation and recovery controls preserved. The visual skin is loaded from the versioned living.js for compatibility with the installed 0.3.0 bootstrap. Brand names belong to their owners.

### Vista previa de control remoto (rama feature/mcp-receiver)

El menú Ajustes incluye Control remoto, desactivado por defecto.
El receptor usa WSS y admite únicamente las acciones definidas por el protocolo.
No se guarda la credencial en el repositorio ni en localStorage; se mantiene en memoria durante la sesión.
La actualización y salida devuelven aceptación, no confirmación de la acción final.
Esta rama no modifica channel.json ni publica una versión estable.
Validación: node --check living.js; node test-receiver.cjs; node test-bootstrap.cjs.
Pendiente: emparejamiento seguro, prueba física en Samsung y conexión del cliente MCP.

Instalación de prueba independiente: agregar gh/derj90/living-tizen@v0.5.0-preview.1 en TizenBrew. La vista de prueba carga directamente living.js y no consulta el canal estable. No activar inicio automático.
