# 📡 Landing Callback Server

Backend en Node.js + Express para recibir, guardar y consultar los callbacks del **Biometric Onboarding Gateway**.

---

## 🚀 Instalación y arranque

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor
npm start

# Modo desarrollo (auto-reload)
npm run dev
```

El servidor corre en **http://localhost:3000**

---

## 📌 Endpoints disponibles

| Método   | Ruta                          | Descripción                             |
|----------|-------------------------------|-----------------------------------------|
| `POST`   | `/callback`                   | Recibe el callback de Landing           |
| `GET`    | `/callbacks`                  | Lista todos los callbacks guardados     |
| `GET`    | `/callbacks/:transactionId`   | Busca un callback por transactionId     |
| `DELETE` | `/callbacks`                  | Limpia todos los callbacks guardados    |

---

## 🔧 Configurar la Callback URL en Landing

Cuando invocas el SDK o haces el POST al gateway, usa como `callbackPath`:

```
http://localhost:3000/callback
```

> ⚠️ Si el gateway está en la nube y necesita llegar a tu localhost, usa [ngrok](https://ngrok.com/):
> ```bash
> ngrok http 3000
> ```
> Copia la URL pública que genera (ej: `https://xxxx.ngrok.io`) y úsala como callbackPath.

---

## 🧪 Probar con curl

### Simular un callback recibido:
```bash
curl -X POST http://localhost:3000/callback \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "213d0fd9-57fb-4a87-8237-2778015c94d5",
    "dni": "00000000A",
    "clientData": { "customerId": "cliente-123" },
    "deviceInfo": { "osName": "iOS", "browser": "Mobile Safari" },
    "resultJSON": {
      "FacialAuthentication": {
        "serviceResultLog": "Positive",
        "serviceFacialSimilarityResult": 0.9917689
      },
      "PassiveLiveness": {
        "serviceResultLog": "Live"
      }
    }
  }'
```

### Ver todos los callbacks:
```bash
curl http://localhost:3000/callbacks
```

### Buscar por transactionId:
```bash
curl http://localhost:3000/callbacks/213d0fd9-57fb-4a87-8237-2778015c94d5
```

### Limpiar callbacks:
```bash
curl -X DELETE http://localhost:3000/callbacks
```

---

## 📁 Datos guardados

Todos los callbacks se guardan en `callbacks.json` en la raíz del proyecto.
Cada entrada incluye el campo `receivedAt` con la fecha/hora de recepción.
