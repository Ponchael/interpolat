export const en = {
  lang: 'en',
  ogLocale: 'en_US',
  siteName: 'Interpolat',
  languageNavLabel: 'Language selector',
  toolsNavLabel: 'Engineering tools',
  linearToolNavLabel: 'Linear',
  backToCalculator: 'Back to calculator',
  theme: {
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
  },
  footer: {
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
    contact: 'Contact',
    rights: '© 2026 Interpolat. All rights reserved.',
  },
  seo: {
    home: {
      title: 'Interpolat - Linear Interpolation Calculator',
      description:
        'Free online linear interpolation calculator. Solve any missing variable, view interactive charts, and export your session history to CSV. Built for engineering and math.',
      ogTitle: 'Interpolat - Linear Interpolation Calculator',
      ogDescription:
        'Enter your data, solve for missing variables, and visualize the linear chart instantly.',
    },
    privacy: {
      title: 'Privacy Policy - Interpolat',
      description:
        'Read how Interpolat handles your privacy. Calculations run 100% locally in your browser without sending personal data to any server.',
      ogTitle: 'Privacy Policy - Interpolat',
      ogDescription:
        'Interpolat privacy policy: client-side calculations, analytics, and advertising disclosures.',
    },
    terms: {
      title: 'Terms and Conditions - Interpolat',
      description:
        'Terms of use for the Interpolat linear interpolation calculator, educational scope, and limitation of liability.',
      ogTitle: 'Terms and Conditions - Interpolat',
      ogDescription:
        'Terms and conditions governing the use of Interpolat engineering tools.',
    },
    contact: {
      title: 'Contact - Interpolat',
      description:
        'Have questions, feedback, or found a bug in Interpolat? Reach out directly to our project team via email.',
      ogTitle: 'Contact - Interpolat',
      ogDescription:
        'Contact the Interpolat team for questions, suggestions, or bug reports.',
    },
  },
  calculator: {
    mainTitle: 'Linear Interpolation Calculator',
    calcTitle: 'Input Data',
    calcSub: 'Enter 5 values and leave 1 blank to solve. Press Enter to calculate.',
    btnCalc: 'Calculate',
    btnNewPoint: 'New point',
    btnClearAll: 'Clear all',
    btnExample: 'Try example',
    chartTitle: 'Interactive Plot',
    chartSub: 'Solid: known range · Dashed: extrapolated',
    editVarTitleX: 'Rename X axis variable',
    editVarTitleY: 'Rename Y axis variable',
    confirmVarLabel: 'Save name',
    cancelVarLabel: 'Cancel',
    targetLabel: 'Target',
    rowLabels: {
      p1: 'P₁',
      target: 'P',
      p2: 'P₂',
    },
    precisionLabel: 'Decimal places',
    copyLabel: 'Copy',
    extrapolationBadge: 'Extrapolation',
    substitutionSummary: 'Show substitution',
    histTitle: 'Session History',
    histHelp: 'Click a row to compare',
    colVars: 'Axes',
    colActions: 'Actions',
    histEmpty: 'No calculations yet. Run a calculation or try the steam table example.',
    btnClearHistory: 'Clear',
    clearHistoryAria: 'Clear session history',
    btnExport: 'Export CSV',
    comparisonTitle: 'Comparison View',
    closeComparisonLabel: 'Close comparison view',
    inputLabelPrefix: 'Value for',
    client: {
      errors: {
        FILL_FIVE: 'Please fill 5 out of 6 boxes. Leave exactly ONE blank.',
        INVALID_NUMBER: 'Please enter valid finite numbers in the filled boxes.',
        INVALID_DATA: 'Math error. Check your input data.',
        DIV_ZERO_X: 'Division by zero: Known X values cannot be equal.',
        DIV_ZERO_Y: 'Division by zero: Known Y values cannot be equal.',
      },
      chart: {
        knownSegment: 'Known range',
        extrapolatedSegment: 'Extrapolated',
        calculatedPoint: 'Calculated point',
      },
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      extrapolationBadge: 'Extrapolation',
      extrapShort: 'Extrap.',
      loadRowTitle: 'Load into calculator',
      loadRowAria: 'Load calculation into calculator',
      deleteRowTitle: 'Delete row',
      deleteRowAria: 'Delete calculation from history',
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
    title: 'How Linear Interpolation Works',
    p1Before: '',
    p1Strong1: 'Linear interpolation',
    p1Middle:
      ' estimates intermediate values from engineering tables when an exact entry is not listed, such as ',
    p1Strong2: 'saturated steam tables',
    p1After: ' or material property sheets.',
    exampleTitle: 'Saturated Steam Table Example',
    exampleCaption: 'Find saturation temperature at 125 kPa between two table entries:',
    exampleColPoint: 'Point',
    exampleColPressure: 'P (kPa)',
    exampleColTemp: 'T (°C)',
    exampleTargetTag: 'Interpolated',
    p2Parts: {
      prefix: 'Assuming a straight line between two known points ',
      mid1: ' and ',
      mid2: ', any missing coordinate of point ',
      suffix: ' follows the same constant slope.',
    },
    eqTitle: 'Linear Equation',
    whereLabel: 'Where',
    isLabel: 'is',
    andLabel: 'and',
    useCaseTitle: 'Common engineering applications',
    useCases: [
      'Thermodynamics tables (Pressure, Temperature, Specific Volume, Enthalpy).',
      'Strength of materials (Stress vs. Strain curves and safety factors).',
      'Fluid mechanics (Dynamic viscosity and density vs. temperature).',
    ],
  },
  legal: {
    privacy: {
      heading: 'Privacy Policy',
      subheading: 'Protection of your Data',
      introBefore: 'At ',
      introStrong: 'Interpolat',
      introAfter:
        ', we respect your privacy and are committed to protecting it. This policy explains how we handle information when you visit our website (interpolat.com).',
      sections: [
        {
          title: '1. Information Collection',
          leadStrong: 'We do not collect personal data.',
          body: ' Our linear interpolation calculator runs entirely in your browser (client-side). The data you enter into the mathematical fields is not sent to any server or saved in our databases.',
        },
        {
          title: '2. Cookies and Traffic Analysis',
          body: 'We use third-party services, such as Google Analytics and Cloudflare, to measure web traffic and protect the page against malicious attacks. These services may use cookies to collect anonymous information about your general location, the type of device you use, and which pages you visit. This helps us improve site performance.',
        },
        {
          title: '3. Advertisements (Google AdSense)',
          body: 'We use Google AdSense to display advertisements. Google and its partners may use cookies to show you relevant ads based on your previous visits to our site or other sites on the Internet.',
        },
      ],
      updated: 'Last updated: April 2026',
    },
    terms: {
      heading: 'Terms and Conditions',
      subheading: 'Use of the Tool',
      introBefore: 'By using the ',
      introStrong: 'Interpolat',
      introAfter:
        ' calculator, you agree to the following terms of use. If you do not agree with them, we invite you not to use our service.',
      sections: [
        {
          title: '1. Educational Purpose',
          bodyBefore: 'Interpolat is a tool designed strictly for ',
          bodyStrong: 'educational purposes and quick reference',
          bodyAfter: ' for students, engineers, and professionals.',
        },
        {
          title: '2. Limitation of Liability',
          bodyBefore:
            'Although we strive to ensure that the linear interpolation algorithm is mathematically accurate, ',
          bodyStrong: 'we are not responsible for any error, loss, or damage',
          bodyAfter:
            " (direct or indirect) that may result from the use of the results generated by this calculator. It is the user's responsibility to verify the calculations before using them in critical projects, engineering designs, or professional applications.",
        },
        {
          title: '3. Service Availability',
          body: 'We reserve the right to modify, suspend, or discontinue the website at any time without prior notice.',
        },
      ],
      updated: 'Last updated: April 2026',
    },
    contact: {
      heading: 'Contact',
      subheading: 'Do you have questions, suggestions, or found a bug?',
      lead: 'We would love to hear from you to keep improving the tool.',
      prompt:
        'You can communicate directly with the Project Director by sending an email to:',
      email: 'contacto.interpolat@gmail.com',
      responseTime:
        'We try to respond to all messages within 24 to 48 business hours.',
    },
  },
};
