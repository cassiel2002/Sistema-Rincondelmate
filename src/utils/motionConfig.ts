// Configuración optimizada de Framer Motion para móviles
export const motionConfig = {
  // Configuración para dispositivos móviles
  mobile: {
    // Transiciones más rápidas
    pageTransition: {
      duration: 0.15,
      ease: "easeInOut"
    },
    // Animaciones de entrada más suaves
    fadeIn: {
      duration: 0.2,
      ease: "easeOut"
    },
    // Hover effects más sutiles
    hover: {
      scale: 1.02,
      y: -1,
      transition: { duration: 0.1 }
    },
    // Tap effects más rápidos
    tap: {
      scale: 0.98,
      transition: { duration: 0.05 }
    },
    // Delays mínimos para mejor rendimiento
    stagger: {
      delayChildren: 0.02,
      staggerChildren: 0.02
    }
  },
  
  // Configuración para desktop
  desktop: {
    pageTransition: {
      duration: 0.3,
      ease: "easeInOut"
    },
    fadeIn: {
      duration: 0.4,
      ease: "easeOut"
    },
    hover: {
      scale: 1.05,
      y: -2,
      transition: { duration: 0.2 }
    },
    tap: {
      scale: 0.95,
      transition: { duration: 0.1 }
    },
    stagger: {
      delayChildren: 0.05,
      staggerChildren: 0.05
    }
  }
};

// Función para detectar si es móvil
export const isMobile = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 640;
};

// Función para obtener la configuración según el dispositivo
export const getMotionConfig = () => {
  return isMobile() ? motionConfig.mobile : motionConfig.desktop;
};

// Configuraciones específicas para componentes
export const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: isMobile() ? 0.2 : 0.4,
      ease: "easeOut"
    }
  }
};

export const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: isMobile() ? 0.02 : 0.05,
      delayChildren: isMobile() ? 0.02 : 0.05
    }
  }
};

export const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: isMobile() ? 0.2 : 0.3,
      ease: "easeOut"
    }
  }
};

export const pageVariants = {
  initial: { 
    opacity: 0, 
    y: isMobile() ? 10 : 20 
  },
  in: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: isMobile() ? 0.15 : 0.3,
      ease: "easeInOut"
    }
  },
  out: { 
    opacity: 0, 
    y: isMobile() ? -10 : -20,
    transition: {
      duration: isMobile() ? 0.15 : 0.3,
      ease: "easeInOut"
    }
  }
};

export const modalVariants = {
  hidden: { 
    opacity: 0, 
    scale: 0.9,
    transition: {
      duration: isMobile() ? 0.1 : 0.2
    }
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      duration: isMobile() ? 0.15 : 0.3,
      ease: "easeOut"
    }
  }
};

// Configuración para botones
export const buttonVariants = {
  hover: {
    scale: isMobile() ? 1.02 : 1.05,
    y: isMobile() ? -1 : -2,
    transition: { duration: isMobile() ? 0.1 : 0.2 }
  },
  tap: {
    scale: isMobile() ? 0.98 : 0.95,
    transition: { duration: isMobile() ? 0.05 : 0.1 }
  }
};

// Configuración para hover effects
export const hoverVariants = {
  hover: {
    y: isMobile() ? -2 : -4,
    transition: { duration: isMobile() ? 0.15 : 0.2 }
  }
};

// Configuración para animaciones de entrada
export const entranceVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: isMobile() ? 0.2 : 0.4,
      ease: "easeOut"
    }
  }
};

// Configuración para listas con stagger
export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: isMobile() ? 0.02 : 0.05,
      delayChildren: isMobile() ? 0.02 : 0.05
    }
  }
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: isMobile() ? 0.15 : 0.3,
      ease: "easeOut"
    }
  }
};
