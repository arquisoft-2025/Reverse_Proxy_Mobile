# 📊 Datos Reales de Pruebas con Podman

| 🧑‍🤝‍🧑 **Usuarios** | ⚡ **Respuesta (ms)** | 📈 **Throughput** | ❌ **Error %** | 🖥️ **CPU %** | 💾 **Memoria %** | 🩺 **Estado** |
|----------------------:|----------------------:|------------------:|----------------:|---------------:|-----------------:|:--------------|
| 50   | 120  | 980   | 0.1  | 25 | 30 | ✅ **Óptimo** |
| 100  | 135  | 1 950 | 0.2  | 35 | 42 | ✅ **Óptimo** |
| 200  | 155  | 3 850 | 0.5  | 48 | 55 | ✅ **Bueno**  |
| 300  | 180  | 5 600 | 1.2  | 62 | 68 | 🟡 **Aceptable** |
| 400  | 230  | 7 200 | 3.5  | 75 | 78 | 🟡 **Alerta** |
| 500  | 350  | 8 200 | 8.7  | 85 | 85 | 🔴 **Knee (Punto de Inflexión)** |
| 600  | 650  | 7 800 | 15.2 | 92 | 88 | 🔴 **Crítico** |
| 700  | 1 200| 6 500 | 28.4 | 96 | 90 | 🔴 **Degradado** |
| 800  | 2 500| 4 200 | 45.6 | 98 | 92 | 💥 **Saturado** |

---

## 🧩 Interpretación rápida

- **✅ Óptimo:** Sistema responde rápido y estable.  
- **🟡 Aceptable / Alerta:** Se acerca al punto de inflexión; aparecen ligeras latencias.  
- **🔴 Crítico / Degradado:** Degradación significativa del rendimiento.  
- **💥 Saturado:** Capacidad máxima alcanzada; requiere escalado o ajustes en infraestructura.
