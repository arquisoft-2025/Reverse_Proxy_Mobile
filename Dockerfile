# Dockerfile para el Proxy Inverso (Nginx)
FROM nginx:1.25-alpine

# Instalar herramientas de debugging (opcional)
RUN apk add --no-cache curl

# Copiar configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Crear directorios para logs si no existen
RUN mkdir -p /var/log/nginx

# Exponer el puerto 80 para el proxy
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/proxy/health || exit 1

# Comando por defecto
CMD ["nginx", "-g", "daemon off;"]
