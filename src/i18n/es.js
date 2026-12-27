export const es = {
  lang: 'es',
  ogLocale: 'es_ES',
  siteName: 'Interpolat',
  languageNavLabel: 'Selector de idioma',
  toolsNavLabel: 'Herramientas de ingeniería',
  linearToolNavLabel: 'Lineal',
  backToCalculator: 'Volver a la calculadora',
  theme: {
    toDark: 'Cambiar a modo oscuro',
    toLight: 'Cambiar a modo claro',
  },
  footer: {
    privacy: 'Política de Privacidad',
    terms: 'Términos y Condiciones',
    contact: 'Contacto',
    rights: '© 2026 Interpolat. Todos los derechos reservados.',
  },
  seo: {
    home: {
      title: 'Interpolat - Calculadora de Interpolación Lineal',
      description:
        'Calculadora gratuita de interpolación lineal online. Resuelve cualquier variable, visualiza gráficas interactivas y exporta tu historial a CSV. Ideal para ingeniería y matemáticas.',
      ogTitle: 'Interpolat - Calculadora de Interpolación Lineal',
      ogDescription:
        'Ingresa tus datos, calcula variables faltantes y obtén la gráfica al instante.',
    },
    privacy: {
      title: 'Política de Privacidad - Interpolat',
      description:
        'Conoce cómo Interpolat protege tu privacidad. Los cálculos se ejecutan 100% en tu navegador sin enviar datos personales a ningún servidor.',
      ogTitle: 'Política de Privacidad - Interpolat',
      ogDescription:
        'Política de privacidad de Interpolat: cálculos en el navegador, analítica y anuncios.',
    },
    terms: {
      title: 'Términos y Condiciones - Interpolat',
      description:
        'Términos de uso de la calculadora de interpolación lineal de Interpolat, propósito educativo y límite de responsabilidad.',
      ogTitle: 'Términos y Condiciones - Interpolat',
      ogDescription:
        'Términos y condiciones aplicables al uso de las herramientas de ingeniería de Interpolat.',
    },
    contact: {
      title: 'Contacto - Interpolat',
      description:
        '¿Tienes dudas, sugerencias o encontraste un error en Interpolat? Comunícate directamente con nuestro equipo por correo electrónico.',
      ogTitle: 'Contacto - Interpolat',
      ogDescription:
        'Contacta al equipo de Interpolat para consultas, sugerencias o reporte de errores.',
    },
  },
  calculator: {
    mainTitle: 'Calculadora de Interpolación Lineal',
    calcTitle: 'Datos de Entrada',
    calcSub: 'Llena 5 casillas y deja 1 en blanco para calcular. Presiona Enter para resolver.',
    btnCalc: 'Calcular',
    btnNewPoint: 'Nuevo punto',
    btnClearAll: 'Limpiar todo',
    btnExample: 'Probar ejemplo',
    chartTitle: 'Gráfica Interactiva',
    chartSub: 'Sólida: intervalo conocido · Punteada: extrapolación',
    editVarTitleX: 'Renombrar variable del eje X',
    editVarTitleY: 'Renombrar variable del eje Y',
    confirmVarLabel: 'Guardar nombre',
    cancelVarLabel: 'Cancelar',
    targetLabel: 'A calcular',
    rowLabels: {
      p1: 'P₁',
      target: 'P',
      p2: 'P₂',
    },
    precisionLabel: 'Decimales',
    copyLabel: 'Copiar',
    extrapolationBadge: 'Extrapolación',
    substitutionSummary: 'Ver sustitución',
    histTitle: 'Historial de Sesión',
    histHelp: 'Clic en una fila para comparar',
    colVars: 'Ejes',
    colActions: 'Acciones',
    histEmpty: 'Aún no hay cálculos. Realiza una interpolación o prueba el ejemplo de vapor saturado.',
    btnClearHistory: 'Limpiar',
    clearHistoryAria: 'Vaciar historial de sesión',
    btnExport: 'Exportar CSV',
    comparisonTitle: 'Vista comparativa',
    closeComparisonLabel: 'Cerrar vista comparativa',
    inputLabelPrefix: 'Valor de',
    client: {
      errors: {
        FILL_FIVE: 'Por favor, llena 5 de las 6 casillas. Deja exactamente UNA en blanco.',
        INVALID_NUMBER: 'Por favor, ingresa números finitos válidos en las casillas llenas.',
        INVALID_DATA: 'Error matemático. Revisa los datos ingresados.',
        DIV_ZERO_X: 'División por cero: Las X conocidas no pueden ser iguales.',
        DIV_ZERO_Y: 'División por cero: Las Y conocidas no pueden ser iguales.',
      },
      chart: {
        knownSegment: 'Intervalo conocido',
        extrapolatedSegment: 'Extrapolado',
        calculatedPoint: 'Punto calculado',
      },
      copyLabel: 'Copiar',
      copiedLabel: 'Copiado',
      extrapolationBadge: 'Extrapolación',
      extrapShort: 'Extrap.',
      loadRowTitle: 'Cargar en calculadora',
      loadRowAria: 'Cargar cálculo en la calculadora',
      deleteRowTitle: 'Borrar fila',
      deleteRowAria: 'Eliminar cálculo del historial',
      example: {
        varX: 'P (kPa)',
        varY: 'T (°C)',
        x1: '100',
        y1: '99.61',
        x2: '150',
        y2: '111.35',
        x3: '125',
        y3: '',
      },
      csvHeaders: ['X₁', 'Y₁', 'X₂', 'Y₂', 'X', 'Y', 'Variables'],
      csvFilename: 'Interpolat_Data.csv',
    },
  },
  education: {
    title: '¿Cómo funciona la interpolación lineal?',
    p1Before: 'La ',
    p1Strong1: 'interpolación lineal',
    p1Middle:
      ' estima valores intermedios en tablas técnicas cuando el dato exacto no aparece listado, como ocurre en ',
    p1Strong2: 'tablas de vapor saturado',
    p1After: ' o fichas de propiedades de materiales.',
    exampleTitle: 'Ejemplo con tabla de vapor saturado',
    exampleCaption: 'Hallar la temperatura de saturación a 125 kPa entre dos registros conocidos:',
    exampleColPoint: 'Punto',
    exampleColPressure: 'P (kPa)',
    exampleColTemp: 'T (°C)',
    exampleTargetTag: 'Interpolado',
    p2Parts: {
      prefix: 'Asumiendo una recta entre dos puntos conocidos ',
      mid1: ' y ',
      mid2: ', cualquier coordenada faltante del punto ',
      suffix: ' conserva la misma pendiente constante.',
    },
    eqTitle: 'Ecuación de la recta',
    whereLabel: 'Donde',
    isLabel: 'es',
    andLabel: 'e',
    useCaseTitle: 'Aplicaciones frecuentes en ingeniería',
    useCases: [
      'Tablas de termodinámica (Presión, Temperatura, Volumen específico, Entalpía).',
      'Resistencia de materiales (Esfuerzo vs. deformación y factores de seguridad).',
      'Mecánica de fluidos (Viscosidad dinámica y densidad según la temperatura).',
    ],
  },
  legal: {
    privacy: {
      heading: 'Política de Privacidad',
      subheading: 'Protección de tus Datos',
      introBefore: 'En ',
      introStrong: 'Interpolat',
      introAfter:
        ', respetamos tu privacidad y estamos comprometidos a protegerla. Esta política explica cómo manejamos la información cuando visitas nuestro sitio web (interpolat.com).',
      sections: [
        {
          title: '1. Recopilación de Información',
          leadStrong: 'No recopilamos datos personales.',
          body: ' Nuestra calculadora de interpolación lineal funciona enteramente en tu navegador (lado del cliente). Los datos que ingresas en las casillas matemáticas no se envían a ningún servidor ni se guardan en nuestras bases de datos.',
        },
        {
          title: '2. Cookies y Análisis de Tráfico',
          body: 'Utilizamos servicios de terceros, como Google Analytics y Cloudflare, para medir el tráfico de la web y proteger la página contra ataques maliciosos. Estos servicios pueden utilizar cookies para recopilar información anónima sobre tu ubicación general, el tipo de dispositivo que usas y qué páginas visitas. Esto nos ayuda a mejorar el rendimiento del sitio.',
        },
        {
          title: '3. Anuncios (Google AdSense)',
          body: 'Utilizamos Google AdSense para mostrar anuncios. Google y sus socios pueden utilizar cookies para mostrarte anuncios relevantes basados en tus visitas anteriores a nuestro sitio u otros sitios en Internet.',
        },
      ],
      updated: 'Última actualización: Abril de 2026',
    },
    terms: {
      heading: 'Términos y Condiciones',
      subheading: 'Uso de la Herramienta',
      introBefore: 'Al utilizar la calculadora de ',
      introStrong: 'Interpolat',
      introAfter:
        ', aceptas los siguientes términos de uso. Si no estás de acuerdo con ellos, te invitamos a no utilizar nuestro servicio.',
      sections: [
        {
          title: '1. Propósito Educativo',
          bodyBefore: 'Interpolat es una herramienta diseñada con fines ',
          bodyStrong: 'estrictamente educativos y de referencia rápida',
          bodyAfter: ' para estudiantes, ingenieros y profesionales.',
        },
        {
          title: '2. Límite de Responsabilidad',
          bodyBefore:
            'Aunque nos esforzamos por garantizar que el algoritmo de interpolación lineal sea matemáticamente preciso, ',
          bodyStrong: 'no nos hacemos responsables de ningún error, pérdida o daño',
          bodyAfter:
            ' (directo o indirecto) que pueda resultar del uso de los resultados generados por esta calculadora. Es responsabilidad del usuario verificar los cálculos antes de utilizarlos en proyectos críticos, diseños de ingeniería o aplicaciones profesionales.',
        },
        {
          title: '3. Disponibilidad del Servicio',
          body: 'Nos reservamos el derecho de modificar, suspender o descontinuar el sitio web en cualquier momento sin previo aviso.',
        },
      ],
      updated: 'Última actualización: Abril de 2026',
    },
    contact: {
      heading: 'Contacto',
      subheading: '¿Tienes dudas, sugerencias o encontraste un error?',
      lead: 'Nos encantaría escucharte para seguir mejorando la herramienta.',
      prompt:
        'Puedes comunicarte directamente con el Director del Proyecto enviando un correo electrónico a:',
      email: 'contacto.interpolat@gmail.com',
      responseTime:
        'Intentamos responder a todos los mensajes en un plazo de 24 a 48 horas hábiles.',
    },
  },
};
