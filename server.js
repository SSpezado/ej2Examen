const express = require('express');
const readline = require('readline');
const http = require('http');
const { Server } = require('socket.io');
const {
    OPCUAServer,
    Variant,
    DataType,
    MessageSecurityMode,
    SecurityPolicy,
    StatusCodes
} = require("node-opcua");

const path = require('path');
const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);

// Configuración de Express para servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));


async function main() {
    try {
        // 1. Servidor OPC UA
        const server = new OPCUAServer({
            port: 4841,
            resourcePath: "/UA/ABBServer",
            securityModes: [MessageSecurityMode.None, MessageSecurityMode.SignAndEncrypt],
            securityPolicies: [SecurityPolicy.None, SecurityPolicy.Basic256Sha256],
            allowAnonymous: true
        });

        await server.initialize();
        const addressSpace = server.engine.addressSpace;
        const namespace = addressSpace.getOwnNamespace();

        const abbFolder = namespace.addObject({
            organizedBy: addressSpace.rootFolder.objects,
            browseName: "ABB_Maquinaria"
        });

        const irb6700 = namespace.addObject({ componentOf: abbFolder, browseName: "Robot_IRB_6700" });

        let robotStatus = "Operational";

        namespace.addVariable({
            componentOf: irb6700,
            browseName: "Status",
            nodeId: "s=Robot_Status",
            dataType: "String",
            value: { get: () => new Variant({ dataType: DataType.String, value: robotStatus }) }
        });

        let powerConsumption = 4.5;
        namespace.addVariable({
            componentOf: irb6700,
            browseName: "Power_kW",
            nodeId: "s=Robot_Power",
            dataType: "Double",
            value: { get: () => new Variant({ dataType: DataType.Double, value: powerConsumption }) }
        });

        const acs880 = namespace.addObject({ componentOf: abbFolder, browseName: "Drive_ACS880" });
        let speedSetpoint = 1500.0;
        namespace.addVariable({
            componentOf: acs880,
            browseName: "SpeedSetpoint_RPM",
            nodeId: "s=ACS880_Speed",
            dataType: "Double",
            value: {
                get: () => new Variant({ dataType: DataType.Double, value: speedSetpoint }),
                set: (variant) => {
                    speedSetpoint = parseFloat(variant.value);
                    console.log(`[ACS880] Web Update: ${speedSetpoint} RPM`);
                    return StatusCodes.Good;
                }
            }
        });

        await server.start();
        console.log("OPC UA Server running on port 4841");

        // 2. Iniciar Dashboard Web
        httpServer.listen(3000, () => {
            console.log("Web Dashboard running at http://localhost:3000");
        });

        // 3. Puente de datos y Control (Socket.io)
        io.on('connection', (socket) => {
            console.log('Web client connected');

            socket.on('set-speed', (value) => {
                speedSetpoint = value;
                console.log(`[OPC UA Control] Speed modified from Web: ${speedSetpoint} RPM`);
            });
        });

        setInterval(() => {
            // Simulación de Telemetría fija
            powerConsumption = 3.5 + (speedSetpoint / 1000) * 1.5 + Math.random();

            // Alarma de sobrecarga básica
            if (speedSetpoint > 2800) {
                robotStatus = "CRITICAL: High Speed Tension";
            } else {
                robotStatus = "Operational";
            }

            // Emisión de datos al Dashboard
            io.emit('telemetry', {
                robotStatus,
                powerConsumption,
                speedSetpoint
            });
        }, 1000);

        // 4. Interfaz de consola interactiva (Entrada de variables manual)
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        console.log("\n [SISTEMA] Consola técnica activa. Comandos disponibles:");
        console.log("   - speed <valor> : Cambia la velocidad del variador");
        console.log("   - exit         : Cierra el servidor\n");

        rl.on('line', (input) => {
            const parts = input.trim().split(' ');
            const cmd = parts[0].toLowerCase();
            const val = parts[1];

            if (cmd === 'speed' && !isNaN(val)) {
                speedSetpoint = parseFloat(val);
                console.log(` [CONSOLE] Speed updated to ${speedSetpoint} RPM`);
            } else if (cmd === 'exit') {
                process.exit(0);
            }
        });

    } catch (err) {
        console.error(err);
    }
}

main();
