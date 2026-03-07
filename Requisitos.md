# **Especificación de Requisitos: Generala Web (IA vs Jugador)**

Este documento detalla los aspectos funcionales, técnicos y visuales para el desarrollo del juego "Generala" utilizando **Astro** como framework base, enfocado en una experiencia de usuario fluida y una IA competitiva.

## **1\. Introducción**

El objetivo es crear una aplicación web estática donde un usuario pueda jugar partidas completas de Generala contra una inteligencia artificial local. El juego debe ser visualmente atractivo, responsivo y fácil de entender.

## **2\. Requisitos Funcionales (RF)**

### **2.1 Gestión de Partida**

* **RF-01: Ciclo de Juego:** El juego debe permitir turnos alternos entre el Jugador y la IA.  
* **RF-02: Sistema de Tiros:** Cada turno consta de hasta 3 lanzamientos de dados.  
* **RF-03: Reserva de Dados:** El usuario debe poder seleccionar qué dados desea conservar ("trabar") entre lanzamientos.  
* **RF-04: Tabla de Puntajes:** Actualización automática de la tabla tras cada turno. Una vez anotada una categoría, no puede modificarse.  
* **RF-05: Finalización:** El juego termina cuando las 11 categorías de ambos jugadores están completas. Se debe declarar un ganador basado en el puntaje total.

### **2.2 Lógica de Puntuación**

* **RF-06: Categorías Menores:** Puntos del 1 al 6 (suma de dados iguales).  
* **RF-07: Categorías Mayores:** \- **Escalera:** (20 pts servida / 25 pts armada).  
  * **Full:** (30 pts servida / 35 pts armada).  
  * **Póker:** (40 pts servida / 45 pts armada).  
  * **Generala:** (50 pts).  
  * **Doble Generala:** (100 pts).

### **2.3 Inteligencia Artificial**

* **RF-08: Toma de Decisiones:** La IA debe evaluar sus dados después de cada tiro y decidir cuáles conservar basándose en las categorías que aún tiene disponibles.  
* **RF-09: Selección de Categoría:** Al finalizar sus 3 tiros, la IA debe elegir la categoría que maximice su puntaje o minimice su pérdida (tachar categorías bajas si no hay jugada).

## **3\. Experiencia de Usuario y Animación (UX)**

### **3.1 El Lanzamiento de Dados**

* **RF-10: Animación Única:** Al presionar "Lanzar", se debe mostrar una animación centralizada (por ejemplo, un vaso agitándose o un torbellino de partículas de dados) que oculte los valores individuales momentáneamente.  
* **RF-11: Transición Visual:** Una vez finalizada la animación (aprox. 1 a 1.5 segundos), esta debe realizar un *fade-out* (desvanecimiento) suave.  
* **RF-12: Revelación de Resultados:** Tras el desvanecimiento, deben aparecer las 5 imágenes estáticas de las caras de los dados resultantes en sus respectivas posiciones.

### **3.2 Interfaz (UI)**

* **RF-13: Tapete de Juego:** Área central clara para la visualización de los dados.  
* **RF-14: Panel Lateral de Puntuación:** Una tabla clara que compare los puntos del Humano vs. IA.  
* **RF-15: Feedback Visual:** Resaltar las categorías donde el jugador puede anotar puntos según su tiro actual.

## **4\. Requisitos No Funcionales (RNF)**

### **4.1 Arquitectura y Rendimiento**

* **RNF-01: Framework:** Uso de **Astro** para la generación de la estructura estática y componentes de UI.  
* **RNF-02: Portabilidad:** El juego debe ser una SPA (Single Page Application) estática, ejecutable desde cualquier servidor de archivos sin necesidad de base de datos.  
* **RNF-03: Tiempo de Respuesta:** La lógica de la IA debe procesarse en menos de 500ms para no afectar la fluidez.

### **4.2 Diseño y Estética**

* **RNF-04: Responsividad:** La interfaz debe adaptarse a dispositivos móviles y escritorio (Mobile First).  
* **RNF-05: Assets Visuales:** Las imágenes de los dados deben ser de alta calidad (SVG preferiblemente) para evitar pixelación en zooms.  
* **RNF-06: Estado Local:** El progreso de la partida debe persistir en el localStorage del navegador para evitar pérdida de datos por recargas accidentales.

## **5\. Casos de Uso Principales**

1. **Lanzamiento Inicial:** El jugador hace clic en "Tirar", ve la animación global, la animación se desvanece y aparecen 5 dados nuevos.  
2. **Selección de Dados:** El jugador toca 2 dados para "bloquearlos" (cambian visualmente a un estado resaltado) y vuelve a tirar los 3 restantes.  
3. **Anotación:** El jugador selecciona la fila de "Full" en la tabla; los puntos se fijan y el turno pasa a la IA.