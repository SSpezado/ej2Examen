const {
    OPCUAClient,
    AttributeIds,
    ClientSubscription,
    ClientMonitoredItem,
    TimestampsToReturn,
    MonitoringParametersOptions,
    MessageSecurityMode,
    SecurityPolicy
} = require("node-opcua");

const endpointUrl = "opc.tcp://localhost:4841/UA/ABBServer";

async function main() {
    try {
        const client = OPCUAClient.create({
            endpointMustExist: false,
            securityMode: MessageSecurityMode.None,
            securityPolicy: SecurityPolicy.None,
            connectionStrategy: {
                maxRetry: 10,
                initialDelay: 1000,
                maxDelay: 10000
            }
        });

        console.log("-------------------------------------------------------");
        console.log(" [CLIENTE M2M] Iniciando conexión con Máquina A...");
        await client.connect(endpointUrl);
        console.log(" [CLIENTE M2M] Conexión establecida con éxito");

        const session = await client.createSession();
        console.log(" [CLIENTE M2M] Sesión creada correctamente");

        // 1. Navegar por el Address Space para encontrar las variables
        const nodesToRead = [
            "ns=1;s=Robot_Status",
            "ns=1;s=Robot_Power",
            "ns=1;s=ACS880_Speed"
        ];

        // 2. Crear una suscripción para monitoreo en tiempo real
        const subscription = ClientSubscription.create(session, {
            requestedPublishingInterval: 1000,
            requestedLifetimeCount: 100,
            requestedMaxKeepAliveCount: 10,
            maxNotificationsPerPublish: 100,
            publishingEnabled: true,
            priority: 10
        });

        subscription.on("started", () => {
            console.log(" [CLIENTE M2M] Suscripción activa. Monitoreando telemetría...");
            console.log("-------------------------------------------------------");
        });

        // Monitorear cada nodo
        nodesToRead.forEach(nodeId => {
            const itemToMonitor = {
                nodeId: nodeId,
                attributeId: AttributeIds.Value
            };
            const parameters = {
                samplingInterval: 250,
                discardOldest: true,
                queueSize: 10
            };

            const monitoredItem = ClientMonitoredItem.create(subscription, itemToMonitor, parameters, TimestampsToReturn.Both);

            monitoredItem.on("changed", (dataValue) => {
                const nodeName = nodeId.split('=')[2];
                console.log(` > [M2M UPDATE] ${nodeName.padEnd(15)} : ${dataValue.value.value}`);
            });
        });

        // 3. Mantener el cliente vivo
        process.on("SIGINT", async () => {
            console.log("\n [CLIENTE M2M] Cerrando sesión...");
            await subscription.terminate();
            await session.close();
            await client.disconnect();
            console.log(" [CLIENTE M2M] Desconectado.");
            process.exit(0);
        });

    } catch (err) {
        console.error(" [ERROR CLIENTE] ", err.message);
    }
}

main();
