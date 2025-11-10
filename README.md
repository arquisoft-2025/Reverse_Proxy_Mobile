# 🏗️ Arquitectura de Microservicios - Mobile Application

## 📊 Diagrama de Arquitectura Completo

```mermaid
graph TB
    subgraph "EXTERNAL ACCESS"
        CLIENT[👤 Cliente/Usuario<br/>Aplicación Móvil]
    end

    subgraph "FRONTEND NETWORK<br/>(Pública - Bridge)"
        PROXY[🔄 Reverse Proxy/Load Balancer<br/>nginx:80<br/>Puerto Externo: 9090<br/>Algorithm: least_conn]
        
        subgraph "API Gateway Instances"
            GW1[⚡ API Gateway 1<br/>PRIMARY<br/>Puerto: 8080 → 8080<br/>Weight: 3<br/>Instance ID: 1]
            GW2[⚡ API Gateway 2<br/>SECONDARY<br/>Puerto: 8081 → 8080<br/>Weight: 2<br/>Instance ID: 2]
            GW3[⚡ API Gateway 3<br/>TERTIARY<br/>Puerto: 8082 → 8080<br/>Weight: 1<br/>Instance ID: 3]
        end
    end

    subgraph "BACKEND NETWORK<br/>(Interna - No External Access)"
        DONATION[📦 Donation API<br/>Flask + GraphQL<br/>Puerto: 5000<br/>MongoDB + Redis]
        USER[👥 User Management API<br/>Flask<br/>Puerto: 5002<br/>MySQL]
        CART[🛒 Shopping Cart API<br/>Flask<br/>Puerto: 5003<br/>MongoDB]
        NOTIF[📧 Notification API<br/>Flask<br/>Puerto: 5001<br/>Email Service]
        BROKER[📬 Notification Broker<br/>Enqueue Service<br/>Puerto: 5002<br/>RabbitMQ Client]
        WORKER[⚙️ Notification Worker<br/>Celery<br/>Async Processing]
        CONSUMER[📥 Notification Consumer<br/>Redis Consumer<br/>RabbitMQ Listener]
    end

    subgraph "DATABASE NETWORK<br/>(Interna - No External Access)"
        MONGO[(🍃 MongoDB<br/>Puerto: 27017 → 27018<br/>donationsdb<br/>shopping_cart_db)]
        MYSQL[(🐬 MySQL 8.0<br/>Puerto: 3306 → 3308<br/>user_management)]
        REDIS[(⚡ Redis 7<br/>Puerto: 6379 → 6380<br/>Cache + Celery Backend)]
    end

    subgraph "MESSAGING NETWORK<br/>(Interna - No External Access)"
        RABBIT[🐰 RabbitMQ 3<br/>Puerto: 5672 → 5673<br/>Management: 15672 → 15673<br/>Queue: notification_queue]
    end

    CLIENT -->|HTTP :9090| PROXY
    PROXY -->|Weight 3| GW1
    PROXY -->|Weight 2| GW2
    PROXY -->|Weight 1| GW3

    GW1 --> DONATION
    GW1 --> USER
    GW1 --> CART
    GW1 --> NOTIF
    
    GW2 --> DONATION
    GW2 --> USER
    GW2 --> CART
    GW2 --> NOTIF
    
    GW3 --> DONATION
    GW3 --> USER
    GW3 --> CART
    GW3 --> NOTIF

    CART --> DONATION
    CART --> NOTIF
    CART --> BROKER
    NOTIF --> DONATION
    BROKER --> RABBIT
    CONSUMER --> RABBIT
    CONSUMER --> NOTIF
    WORKER --> NOTIF
    WORKER --> DONATION

    DONATION --> MONGO
    DONATION --> REDIS
    CART --> MONGO
    USER --> MYSQL
    WORKER --> REDIS

    classDef frontend fill:#e1f5ff,stroke:#01579b,stroke-width:3px,color:#000
    classDef backend fill:#fff3e0,stroke:#e65100,stroke-width:2px,color:#000
    classDef database fill:#f3e5f5,stroke:#4a148c,stroke-width:2px,color:#000
    classDef messaging fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px,color:#000
    classDef external fill:#ffebee,stroke:#b71c1c,stroke-width:3px,color:#000

    class PROXY,GW1,GW2,GW3 frontend
    class DONATION,USER,CART,NOTIF,BROKER,WORKER,CONSUMER backend
    class MONGO,MYSQL,REDIS database
    class RABBIT messaging
    class CLIENT external
```

---

## 🌐 Tabla de Redes

| Red | Tipo | Acceso | Descripción |
|-----|------|--------|-------------|
| **frontend-network** | Bridge | Público | Reverse Proxy y API Gateways |
| **backend-network** | Bridge | Interno | Microservicios backend |
| **database-network** | Bridge | Interno | Bases de datos y cache |
| **messaging-network** | Bridge | Interno | Message broker (RabbitMQ) |

---

## 🚀 Servicios y Puertos

### 🔵 Capa Frontend

| Servicio | Puerto Externo | Puerto Interno | Peso | Descripción |
|----------|---------------|----------------|------|-------------|
| **Reverse Proxy** | 9090 | 80 | - | Nginx Load Balancer (least_conn) |
| **API Gateway 1** | 8080 | 8080 | 3 | Instancia Primaria |
| **API Gateway 2** | 8081 | 8080 | 2 | Instancia Secundaria |
| **API Gateway 3** | 8082 | 8080 | 1 | Instancia Terciaria |

### 🟠 Capa Backend (Microservicios)

| Servicio | Puerto | Tecnología | Base de Datos | Descripción |
|----------|--------|------------|---------------|-------------|
| **Donation API** | 5000 | Flask + GraphQL | MongoDB + Redis | Gestión de donaciones |
| **User Management API** | 5002 | Flask | MySQL | Gestión de usuarios y autenticación |
| **Shopping Cart API** | 5003 | Flask | MongoDB | Carrito de compras |
| **Notification API** | 5001 | Flask | - | Servicio de notificaciones email |
| **Notification Broker** | 5002 | Python | RabbitMQ | Encolamiento de notificaciones |
| **Notification Worker** | - | Celery | Redis | Procesamiento asíncrono |
| **Notification Consumer** | - | Python | RabbitMQ | Consumidor de mensajes |

### 🟣 Bases de Datos

| Servicio | Puerto Externo | Puerto Interno | Tipo | Uso |
|----------|---------------|----------------|------|-----|
| **MongoDB** | 27018 | 27017 | NoSQL | Donaciones y carritos |
| **MySQL** | 3308 | 3306 | SQL | Usuarios |
| **Redis** | 6380 | 6379 | Cache | Cache + Celery backend |
| **RabbitMQ** | 5673 / 15673 | 5672 / 15672 | Message Broker | Colas de mensajes |

---

## 📦 Volúmenes Persistentes

| Volumen | Propósito |
|---------|-----------|
| `mobile_mongo_data` | Datos de MongoDB |
| `mobile_mysql_data` | Datos de MySQL |
| `api-gateway-1-certs` | Certificados SSL Gateway 1 |
| `api-gateway-2-certs` | Certificados SSL Gateway 2 |
| `api-gateway-3-certs` | Certificados SSL Gateway 3 |
| `reverse-proxy-logs` | Logs del proxy |
| `uploads` | Archivos subidos (Donation API) |

---

## 🔧 Configuración y Despliegue

### Requisitos Previos
- Docker Engine 20.10+
- Docker Compose 2.0+
- Mínimo 4GB RAM disponible
- Puertos libres: 9090, 8080-8082, 5000-5003, 27018, 3308, 6380, 5673, 15673

### Variables de Entorno Requeridas

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Email Configuration
MAIL_USERNAME=tu_email@gmail.com
MAIL_PASSWORD=tu_password_app
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_SENDER=tu_email@gmail.com

# Mailjet (Opcional)
MAILJET_API_KEY_PUBLIC=tu_api_key_public
MAILJET_API_KEY_PRIVATE=tu_api_key_private

# Security
INTERNAL_SERVICE_KEY=tu_clave_secreta_interna
JWT_SECRET_KEY=lkhjap8gy2p_03kt
```

### Iniciar Servicios

```bash
# Construir e iniciar todos los servicios
docker-compose up -d --build

# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f reverse-proxy

# Verificar estado de los servicios
docker-compose ps

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes (CUIDADO: borra datos)
docker-compose down -v
```

---

## 🔍 Health Checks

Todos los servicios críticos tienen health checks configurados:

| Servicio | Endpoint | Intervalo | Timeout |
|----------|----------|-----------|---------|
| API Gateways | `/health` | 30s | 10s |
| Reverse Proxy | `/proxy/health` | 30s | 3s |
| Donation API | `/graphql` | 30s | 5s |
| Shopping Cart API | `/health` | 30s | 5s |
| MongoDB | `mongosh ping` | 10s | 10s |
| MySQL | `mysqladmin ping` | - | 20s |

---

## 🔐 Seguridad

### Aislamiento de Redes
- ✅ **Backend Network**: `internal: true` - Sin acceso externo
- ✅ **Database Network**: `internal: true` - Solo accesible por servicios autorizados
- ✅ **Messaging Network**: `internal: true` - RabbitMQ aislado
- ✅ **Frontend Network**: Única red con acceso público

### Autenticación
- JWT para autenticación de usuarios
- Internal Service Key para comunicación entre microservicios
- Variables de entorno para credenciales sensibles

---

## 📈 Monitoreo

### RabbitMQ Management
Accede a la interfaz de gestión de RabbitMQ:
- URL: http://localhost:15673
- Usuario: `guest`
- Contraseña: `guest`

### Logs del Reverse Proxy
Los logs de Nginx se almacenan en el volumen `reverse-proxy-logs`

```bash
# Ver logs en tiempo real
docker-compose exec reverse-proxy tail -f /var/log/nginx/access.log
docker-compose exec reverse-proxy tail -f /var/log/nginx/error.log
```

---

## 🧪 Testing

### Probar el Load Balancer

```bash
# Hacer múltiples peticiones para ver el balanceo
for i in {1..10}; do
  curl -s http://localhost:9090/proxy/health | grep instance
done
```

### Probar Health Checks

```bash
# Gateway 1
curl http://localhost:8080/health

# Gateway 2
curl http://localhost:8081/health

# Gateway 3
curl http://localhost:8082/health

# Reverse Proxy
curl http://localhost:9090/proxy/health
```

---

## 🔄 Escalabilidad

### Agregar más instancias del Gateway

Edita `docker-compose.yml` y agrega:

```yaml
api-gateway-4:
  # ... copia la configuración de api-gateway-3
  container_name: mobile-api-gateway-4
  ports:
    - "8083:8080"
  environment:
    - INSTANCE_ID=4
  labels:
    - "load-balancer.weight=1"
```

Actualiza `nginx.conf` para incluir el nuevo upstream.

---

## 🐛 Troubleshooting

### Los servicios no inician
```bash
# Verificar logs
docker-compose logs

# Verificar recursos
docker stats

# Reiniciar servicios específicos
docker-compose restart donation-api
```

### Problemas de conectividad entre servicios
```bash
# Verificar redes
docker network ls
docker network inspect mobile-backend-network

# Probar conectividad
docker-compose exec api-gateway-1 ping donation-api
```

### Base de datos no responde
```bash
# Verificar estado de MongoDB
docker-compose exec mongo mongosh --eval "db.adminCommand('ping')"

# Verificar estado de MySQL
docker-compose exec mysql mysqladmin ping -h localhost
```

---

## 📚 Documentación Adicional

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Nginx Load Balancing](https://nginx.org/en/docs/http/load_balancing.html)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [RabbitMQ Tutorials](https://www.rabbitmq.com/getstarted.html)
- [Celery Documentation](https://docs.celeryq.dev/)

---

## 👥 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 📞 Contacto

Para preguntas o soporte, contacta a [tu-email@ejemplo.com](mailto:tu-email@ejemplo.com)

---

**Última actualización:** Noviembre 2025