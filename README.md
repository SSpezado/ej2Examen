# ABB Industrial Control | OPC UA Smart Gateway 🤖🏭

[![OPC UA](https://img.shields.io/badge/Protocol-OPC%20UA-red.svg)](https://opcfoundation.org/)
[![Node.js](https://img.shields.io/badge/Stack-Node.js-green.svg)](https://nodejs.org/)
[![Socket.io](https://img.shields.io/badge/Real--time-Socket.io-blue.svg)](https://socket.io/)
[![GitHub Pages](https://img.shields.io/badge/Showcase-GitHub%20Pages-orange.svg)](https://sspezado.github.io/)

A high-performance IIoT gateway that bridges industrial machinery (OPC UA) with modern web-based monitoring and control dashboards. This system demonstrates a full-stack M2M (Machine-to-Machine) architecture with real-time telemetry and bi-directional control.

---

## 📸 Dashboard Preview

![Dashboard Showcase](https://raw.githubusercontent.com/SSpezado/ej2Examen/main/docs/dashboard.png)
> *Note: Visit the [GitHub Pages Showcase](https://sspezado.github.io/ej2Examen) for a static UI preview.*

---

## 🏗️ Architecture Design

```mermaid
graph TD
    subgraph "Industrial Layer (OPC UA)"
        S[OPC UA Server Instance]
        R[Robot IRB 6700 - Telemetry]
        D[Drive ACS880 - Control]
    end

    subgraph "Gateway Layer (Node.js)"
        G[Smart Gateway]
        G -- Reads/Writes --> S
        G -- Emits Telemetry --> Socket[Socket.io Bridge]
    end

    subgraph "Presentation Layer"
        W[Web Dashboard]
        W -- Receives Real-time Data --> Socket
        W -- Sends Commands --> Socket
        Socket -- Forwards Commands --> G
    end

    subgraph "Client Layer (M2M)"
        C[M2M Client]
        C -- Subscribes to --> S
    end
```

---

## 🚀 Key Features

- **Industrial Interoperability**: Implements the IEC 62541 (OPC UA) standard.
- **Real-time Telemetry**: Sub-second updates for power consumption and motor speeds.
- **Bi-directional Control**: Modify motor parameters via a premium web UI or CLI.
- **Full-Stack Integration**: Combines professional backend logic with a high-fidelity frontend.
- **M2M Communication**: Includes a dedicated client for cross-machine data exchange.

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (installed with Node.js)

### 1. Clone the repository
```bash
git clone https://github.com/SSpezado/ej2Examen.git
cd ej2Examen
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the Server
```bash
node server.js
```
The server will start:
- **OPC UA Endpoint**: `opc.tcp://localhost:4841/UA/ABBServer`
- **Web Dashboard**: `http://localhost:3000`

### 4. (Optional) Run the M2M Client
In a separate terminal:
```bash
node client.js
```

---

## 📟 Console Commands
While the server is running, you can interact directly via the console:
- `speed <value>`: Manually set the ACS880 motor speed.
- `exit`: Securely shutdown the server.

---

## 🛡️ Tech Stack
- **Backend**: Node.js, Express.
- **Industrial Protocol**: `node-opcua`.
- **Real-time**: Socket.io.
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript (ES6).

---

## 📄 License
This project is licensed under the ISC License.

---
Built with ❤️ by [SSpezado](https://github.com/SSpezado)
