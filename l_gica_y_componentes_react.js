const { useState, useEffect, useMemo } = React;

// --- Configuración de Firebase y de la Aplicación ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'uptll-practicas-valledelapascua';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// Lista de PNF disponibles en la Extensión Valle de la Pascua
const PNF_LIST = [
  "Administración",
  "Contaduría Pública",
  "Informática",
  "Agroalimentación",
  "Medicina Veterinaria",
  "Ingeniería Mecánica",
  "Electricidad"
];

// Configuración institucional predeterminada
const DEFAULT_CONFIG = {
  coordinadoraNombre: "Dra. Adriana Acosta",
  coordinadoraCargo: "Coordinadora General de Prácticas Profesionales",
  extensionNombre: "Extensión Valle de la Pascua",
  periodoVigente: "2026-II",
  clausulaCompromiso: "Declaro bajo fe de juramento que todos los datos contenidos en esta planilla son auténticos y que asumo el compromiso de cumplir formalmente con el reglamento de prácticas profesionales de la UPTLL Juana Ramírez."
};

// Iconos SVG reutilizables
const Icons = {
  Building: () => <svg className="w-5 h-5 inline-block mr-2 text-gold-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-4 0H9m1-11h2m-2 4h2m-2 4h2"></path></svg>,
  User: () => <svg className="w-5 h-5 inline-block mr-2 text-gold-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>,
  Academic: () => <svg className="w-5 h-5 inline-block mr-2 text-gold-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 01-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path></svg>,
  Lock: () => <svg className="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>,
  Printer: () => <svg className="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>,
  Search: () => <svg className="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>,
  Check: () => <svg className="w-5 h-5 inline-block text-emerald-400 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>,
  Download: () => <svg className="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>,
  Edit: () => <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>,
  Trash: () => <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>,
  Eye: () => <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>,
  Gear: () => <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
};

function App() {
  // Navegación principal: 'form' | 'lookup' | 'admin' | 'about'
  const [activeTab, setActiveTab] = useState('form');
  
  // Estado de Firebase
  const [db, setDb] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Configuración dinámica del sistema
  const [systemConfig, setSystemConfig] = useState(DEFAULT_CONFIG);

  // Estado inicial del formulario del estudiante
  const initialFormState = {
    // Datos Personales
    cedulaTipo: 'V',
    cedulaNumero: '',
    nombres: '',
    apellidos: '',
    fechaNacimiento: '',
    edad: '',
    telefono: '',
    correo: '',
    direccionHabitacion: '',
    municipioParroquia: 'Infante / Valle de la Pascua',
    contactoEmergencia: '',
    telefonoEmergencia: '',

    // Datos Académicos
    pnf: 'Informática',
    trayecto: 'Trayecto III',
    tramoSemestre: 'Tramo VI',
    seccion: 'Sección M-01',
    turno: 'Mañana',
    periodoAcademico: '2026-II',
    indiceAcademico: '',
    ucAprobadas: '',
    modalidadPractica: 'Regular (Presencial)',

    // Datos Empresa
    empresaNombre: '',
    empresaRif: 'J-',
    empresaTipo: 'Pública',
    empresaDireccion: '',
    empresaTelefono: '',
    empresaDepartamento: '',
    tutorNombre: '',
    tutorCedula: '',
    tutorCargo: '',
    tutorContacto: '',
    fechaTentativaInicio: '',
    fechaTentativaFin: '',
    horarioPropuesto: '8:00 AM a 12:00 PM y 1:00 PM a 4:00 PM',
    observacionesEstudiante: ''
  };

  const [formData, setFormData] = useState(initialFormState);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Planilla seleccionada para mostrar o imprimir
  const [currentPlanilla, setCurrentPlanilla] = useState(null);

  // Estado de búsqueda por cédula
  const [searchCedulaTipo, setSearchCedulaTipo] = useState('V');
  const [searchCedulaNumero, setSearchCedulaNumero] = useState('');
  const [searchResultMsg, setSearchResultMsg] = useState('');

  // Estado de autenticación administrativa
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState('');
  const [masterPass, setMasterPass] = useState('ADMIN2026');
  const [adminPassError, setAdminPassError] = useState('');
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [newPass, setNewPass] = useState('');

  // Filtros y modales de administración
  const [adminSearch, setAdminSearch] = useState('');
  const [adminPnfFilter, setAdminPnfFilter] = useState('Todos');
  const [adminStatusFilter, setAdminStatusFilter] = useState('Todos');
  const [editingRecord, setEditingRecord] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Notificaciones tipo Toast
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Cálculo automático de edad al cambiar la fecha de nacimiento
  const handleFechaNacimientoChange = (e) => {
    const dateVal = e.target.value;
    setFormData(prev => {
      let calculatedAge = prev.edad;
      if (dateVal) {
        const birthDate = new Date(dateVal);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        calculatedAge = age > 0 ? age.toString() : '';
      }
      return { ...prev, fechaNacimiento: dateVal, edad: calculatedAge };
    });
  };

  // ----------------------------------------------------
  // Sincronización con Firebase Firestore
  // ----------------------------------------------------
  useEffect(() => {
    let unsubscribe = () => {};

    const initFirebase = async () => {
      try {
        if (!window.FirebaseServices) {
          setLoading(false);
          return;
        }

        const { initializeApp, getAuth, signInAnonymously, signInWithCustomToken, getFirestore, collection, onSnapshot } = window.FirebaseServices;

        let app;
        if (firebaseConfig) {
          app = initializeApp(firebaseConfig);
        } else {
          app = initializeApp({
            apiKey: "demo-key",
            authDomain: "demo-app.firebaseapp.com",
            projectId: "demo-app",
            storageBucket: "demo-app.appspot.com",
            messagingSenderId: "123456789",
            appId: "1:123456789:web:demo"
          });
        }

        const authInstance = getAuth(app);
        const firestoreInstance = getFirestore(app);
        setDb(firestoreInstance);

        if (initialAuthToken) {
          await signInWithCustomToken(authInstance, initialAuthToken);
        } else {
          await signInAnonymously(authInstance);
        }

        const colRef = collection(firestoreInstance, 'artifacts', appId, 'public', 'data', 'preinscripciones');

        unsubscribe = onSnapshot(colRef, 
          (snapshot) => {
            const list = [];
            snapshot.forEach(docSnap => {
              list.push({ id: docSnap.id, ...docSnap.data() });
            });
            list.sort((a, b) => (b.timestampRaw || 0) - (a.timestampRaw || 0));
            setRecords(list);
            setLoading(false);
          },
          (error) => {
            console.error("Error de snapshot en Firestore:", error);
            setLoading(false);
          }
        );
      } catch (err) {
        console.error("Error configurando Firebase:", err);
        setLoading(false);
      }
    };

    initFirebase();
    return () => unsubscribe();
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ----------------------------------------------------
  // Envío de Preinscripción del Estudiante
  // ----------------------------------------------------
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cedulaCompleta = `${formData.cedulaTipo}-${formData.cedulaNumero.trim()}`;
    if (!formData.cedulaNumero.trim()) {
      setFormError('Por favor ingrese su número de Cédula de Identidad.');
      return;
    }

    const existing = records.find(r => r.cedulaCompleta.toUpperCase() === cedulaCompleta.toUpperCase());
    if (existing) {
      setFormError(`La cédula ${cedulaCompleta} ya registra una solicitud (Código: ${existing.codigoRegistro}). No se permiten inscripciones duplicadas.`);
      return;
    }

    setSubmitting(true);

    try {
      const timestampNow = new Date();
      const fechaFormateada = timestampNow.toLocaleDateString('es-VE', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
      const codigoGenerado = `PP-2026-${formData.cedulaNumero.trim()}`;

      const newRecord = {
        ...formData,
        cedulaCompleta,
        codigoRegistro: codigoGenerado,
        fechaRegistro: fechaFormateada,
        timestampRaw: timestampNow.getTime(),
        estatus: 'Pendiente',
        tutorAcademicoAsignado: 'Por Asignar por Coordinación',
        observacionesAdmin: '',
        bloqueadoModificacion: true,
        autorNombre: "Dra. Adriana Acosta",
        derechosAutor: "© 2026 Dra. Adriana Acosta — Todos los derechos reservados."
      };

      if (db) {
        const { doc, setDoc } = window.FirebaseServices;
        const docId = cedulaCompleta.replace(/[^A-Za-z0-9]/g, '_');
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'preinscripciones', docId);
        await setDoc(docRef, newRecord);
      } else {
        setRecords(prev => [newRecord, ...prev]);
      }

      setCurrentPlanilla(newRecord);
      showToast(`¡Preinscripción registrada con éxito! Código: ${codigoGenerado}`);
      setFormData(initialFormState);
    } catch (err) {
      console.error("Error al registrar:", err);
      setFormError('Ocurrió un inconveniente al registrar la preinscripción. Intente de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // Consulta / Búsqueda por Cédula
  // ----------------------------------------------------
  const handleSearchCedula = (e) => {
    e.preventDefault();
    setSearchResultMsg('');
    const targetCedula = `${searchCedulaTipo}-${searchCedulaNumero.trim()}`.toUpperCase();

    if (!searchCedulaNumero.trim()) {
      setSearchResultMsg('Ingrese el número de cédula.');
      return;
    }

    const found = records.find(r => r.cedulaCompleta.toUpperCase() === targetCedula);
    if (found) {
      setCurrentPlanilla(found);
      setSearchResultMsg('');
      showToast('Solicitud cargada correctamente.');
    } else {
      setCurrentPlanilla(null);
      setSearchResultMsg(`No se encontró registro para la Cédula ${targetCedula}.`);
    }
  };

  // ----------------------------------------------------
  // Autenticación y Acciones Administrativas
  // ----------------------------------------------------
  const handleAdminLogin = (e) => {
    e.preventDefault();
    setAdminPassError('');
    if (adminPassInput === masterPass) {
      setIsAdminAuth(true);
      setAdminPassInput('');
      showToast('Sesión iniciada como Administradora Principal (Dra. Adriana Acosta).');
    } else {
      setAdminPassError('Contraseña incorrecta. Verifique el código maestro.');
    }
  };

  const handleUpdateMasterPass = (e) => {
    e.preventDefault();
    if (newPass.trim().length < 4) {
      showToast('La clave debe tener al menos 4 caracteres.', 'error');
      return;
    }
    setMasterPass(newPass.trim());
    setNewPass('');
    setShowChangePassModal(false);
    showToast('Clave maestra actualizada correctamente.');
  };

  const handleSaveAdminEdit = async (e) => {
    e.preventDefault();
    if (!editingRecord) return;

    try {
      if (db) {
        const { doc, setDoc } = window.FirebaseServices;
        const docId = editingRecord.cedulaCompleta.replace(/[^A-Za-z0-9]/g, '_');
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'preinscripciones', docId);
        await setDoc(docRef, editingRecord, { merge: true });
      } else {
        setRecords(prev => prev.map(r => r.cedulaCompleta === editingRecord.cedulaCompleta ? editingRecord : r));
      }
      setShowEditModal(false);
      showToast('Registro actualizado exitosamente.');
    } catch (err) {
      console.error("Error al actualizar:", err);
      showToast('Error al modificar registro.', 'error');
    }
  };

  const handleQuickStatusChange = async (rec, newStatus) => {
    try {
      const updated = { ...rec, estatus: newStatus };
      if (db) {
        const { doc, updateDoc } = window.FirebaseServices;
        const docId = rec.cedulaCompleta.replace(/[^A-Za-z0-9]/g, '_');
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'preinscripciones', docId);
        await updateDoc(docRef, { estatus: newStatus });
      } else {
        setRecords(prev => prev.map(r => r.cedulaCompleta === rec.cedulaCompleta ? updated : r));
      }
      showToast(`Estatus de ${rec.nombres} modificado a: ${newStatus}`);
    } catch (err) {
      console.error("Error cambiando estatus:", err);
      showToast('No se pudo actualizar estatus.', 'error');
    }
  };

  const handleDeleteRecord = async (rec) => {
    if (!window.confirm(`¿Está segura de eliminar permanentemente la solicitud de ${rec.nombres} ${rec.apellidos} (${rec.cedulaCompleta})?`)) {
      return;
    }

    try {
      if (db) {
        const { doc, deleteDoc } = window.FirebaseServices;
        const docId = rec.cedulaCompleta.replace(/[^A-Za-z0-9]/g, '_');
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'preinscripciones', docId);
        await deleteDoc(docRef);
      } else {
        setRecords(prev => prev.filter(r => r.cedulaCompleta !== rec.cedulaCompleta));
      }
      showToast('Solicitud eliminada.');
    } catch (err) {
      console.error("Error eliminando:", err);
      showToast('Error al eliminar registro.', 'error');
    }
  };

  // Exportar Base de Datos a CSV/Excel
  const handleExportCSV = () => {
    if (records.length === 0) {
      showToast('No hay preinscripciones para exportar.', 'error');
      return;
    }

    const headers = [
      'Código', 'Cédula', 'Nombres', 'Apellidos', 'Edad', 'Fecha Nac.',
      'Teléfono', 'Correo', 'Municipio/Parroquia', 'Contacto Emergencia',
      'PNF', 'Trayecto', 'Tramo', 'Sección', 'Turno', 'Índice', 'UC Aprobadas', 'Modalidad',
      'Empresa', 'RIF', 'Tipo Entidad', 'Dirección Empresa', 'Tutor Empresarial', 'Cédula Tutor',
      'Cargo Tutor', 'Contacto Tutor', 'Tutor Académico Asignado', 'Estatus', 'Fecha Registro'
    ];

    const rows = records.map(r => [
      `"${r.codigoRegistro || ''}"`,
      `"${r.cedulaCompleta || ''}"`,
      `"${r.nombres || ''}"`,
      `"${r.apellidos || ''}"`,
      `"${r.edad || ''}"`,
      `"${r.fechaNacimiento || ''}"`,
      `"${r.telefono || ''}"`,
      `"${r.correo || ''}"`,
      `"${r.municipioParroquia || ''}"`,
      `"${r.contactoEmergencia || ''} (${r.telefonoEmergencia || ''})"`,
      `"${r.pnf || ''}"`,
      `"${r.trayecto || ''}"`,
      `"${r.tramoSemestre || ''}"`,
      `"${r.seccion || ''}"`,
      `"${r.turno || ''}"`,
      `"${r.indiceAcademico || ''}"`,
      `"${r.ucAprobadas || ''}"`,
      `"${r.modalidadPractica || ''}"`,
      `"${r.empresaNombre || ''}"`,
      `"${r.empresaRif || ''}"`,
      `"${r.empresaTipo || ''}"`,
      `"${r.empresaDireccion || ''}"`,
      `"${r.tutorNombre || ''}"`,
      `"${r.tutorCedula || ''}"`,
      `"${r.tutorCargo || ''}"`,
      `"${r.tutorContacto || ''}"`,
      `"${r.tutorAcademicoAsignado || ''}"`,
      `"${r.estatus || ''}"`,
      `"${r.fechaRegistro || ''}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Preinscripciones_UPTLL_ValleDeLaPascua_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Base de datos exportada exitosamente.');
  };

  // Registros filtrados y métricas administrativas
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const matchSearch = (
        (r.cedulaCompleta || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
        (r.nombres || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
        (r.apellidos || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
        (r.empresaNombre || '').toLowerCase().includes(adminSearch.toLowerCase()) ||
        (r.codigoRegistro || '').toLowerCase().includes(adminSearch.toLowerCase())
      );
      const matchPnf = adminPnfFilter === 'Todos' || r.pnf === adminPnfFilter;
      const matchStatus = adminStatusFilter === 'Todos' || r.estatus === adminStatusFilter;
      return matchSearch && matchPnf && matchStatus;
    });
  }, [records, adminSearch, adminPnfFilter, adminStatusFilter]);

  const stats = useMemo(() => {
    const total = records.length;
    const aprobadas = records.filter(r => r.estatus === 'Aprobada').length;
    const pendientes = records.filter(r => r.estatus === 'Pendiente').length;
    const observaciones = records.filter(r => r.estatus === 'Con Observaciones').length;
    return { total, aprobadas, pendientes, observaciones };
  }, [records]);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      
      {/* Banner de Notificaciones Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-2xl text-white font-medium flex items-center gap-2 transition-all duration-300 ${toast.type === 'error' ? 'bg-red-700' : 'bg-emerald-700'}`}>
          {toast.type === 'error' ? '⚠️' : '✅'} {toast.message}
        </div>
      )}

      {/* Encabezado Institucional Superior */}
      <header className="bg-gradient-to-r from-vinotinto-dark via-vinotinto to-vinotinto-dark text-white border-b-4 border-gold shadow-md no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Emblema y Marca Institucional */}
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-14 h-14 bg-white/10 backdrop-blur border border-gold-accent/40 rounded-full flex items-center justify-center p-2 shadow-inner">
              <svg className="w-10 h-10 text-gold-accent" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-5.45 9-12V5l-9-3zm0 4a3 3 0 110 6 3 3 0 010-6zm-7 13.29V11c0-1.1.9-2 2-2h10a2 2 0 012 2v4.29c-3.19.78-6.81 1.71-7 1.71s-3.81-.93-7-1.71z" />
              </svg>
            </div>
            <div>
              <span className="text-[10px] sm:text-xs tracking-wider uppercase text-gold-light font-extrabold block">
                UPTLL "Juana Ramírez" — Extensión Valle de la Pascua
              </span>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight">
                Preinscripción de Prácticas Profesionales
              </h1>
              <p className="text-xs text-slate-200 font-medium flex items-center gap-1">
                <span>Coordinación General:</span> 
                <strong className="text-gold-light font-bold">Dra. Adriana Acosta</strong>
              </p>
            </div>
          </div>

          {/* Pestañas de Navegación */}
          <nav className="flex flex-wrap justify-center gap-1.5 bg-black/30 p-1.5 rounded-2xl border border-white/10">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${activeTab === 'form' ? 'bg-gold-accent text-vinotinto-dark shadow-md font-extrabold' : 'text-slate-200 hover:text-white hover:bg-white/10'}`}
            >
              <Icons.Academic /> Ficha Técnica
            </button>
            <button
              onClick={() => setActiveTab('lookup')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${activeTab === 'lookup' ? 'bg-gold-accent text-vinotinto-dark shadow-md font-extrabold' : 'text-slate-200 hover:text-white hover:bg-white/10'}`}
            >
              <Icons.Search /> Consultar / Planilla
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${activeTab === 'admin' ? 'bg-gold-accent text-vinotinto-dark shadow-md font-extrabold' : 'text-slate-200 hover:text-white hover:bg-white/10'}`}
            >
              <Icons.Lock /> Coordinación Admin
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${activeTab === 'about' ? 'bg-white/20 text-white font-extrabold' : 'text-slate-300 hover:text-white hover:bg-white/10'}`}
            >
              © Derechos de Autor
            </button>
          </nav>

        </div>
      </header>

      {/* Banner Informativo del Período */}
      <div className="bg-navy text-slate-300 text-xs py-2 px-4 text-center border-b border-slate-700 font-medium flex flex-wrap items-center justify-center gap-3 no-print">
        <span>📍 Sede: <strong>Valle de la Pascua, Estado Guárico</strong></span>
        <span>•</span>
        <span>Período Académico: <strong className="text-gold-light">{systemConfig.periodoVigente}</strong></span>
        <span>•</span>
        <span>Diseño del Sistema: <strong className="text-white">Dra. Adriana Acosta</strong></span>
      </div>

      {/* Área Principal de Contenido */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">

        {/* ========================================================= */}
        {/* PESTAÑA 1: FORMULARIO DE FICHA TÉCNICA (ESTUDIANTE)       */}
        {/* ========================================================= */}
        {activeTab === 'form' && (
          <div className="space-y-6">
            
            {/* Tarjeta Informativa */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-vinotinto-subtle text-vinotinto rounded-2xl hidden sm:block">
                  <Icons.Academic />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-vinotinto">UPTLL "Juana Ramírez" — Extensión Valle de la Pascua</span>
                  <h2 className="text-xl font-black text-slate-900 mt-0.5">
                    Ficha Técnica Oficial de Preinscripción de Prácticas Profesionales
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Complete cuidadosamente todas las secciones solicitadas. Al procesar esta ficha técnica, el sistema formalizará su inscripción e inhabilitará la modificación directa para garantizar la seguridad institucional del expediente.
                  </p>
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                    <span>🔒 <strong>Aviso de Seguridad:</strong> Una vez enviada la ficha técnica, los datos quedarán en estricto modo de solo lectura para el estudiante. Únicamente la Coordinación Principal (Dra. Adriana Acosta) posee atribuciones de modificación posterior.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Banner de Error de Formulario */}
            {formError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-600 text-red-800 rounded-xl text-xs font-bold">
                ⚠️ {formError}
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleStudentSubmit} className="space-y-8">
              
              {/* SECCIÓN 1: DATOS PERSONALES */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                  <div className="w-8 h-8 rounded-xl bg-vinotinto text-white flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center">
                    <Icons.User /> Datos Personales del Estudiante
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  
                  {/* Cédula */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Cédula de Identidad <span className="text-red-500">*</span>
                    </label>
                    <div className="flex">
                      <select
                        name="cedulaTipo"
                        value={formData.cedulaTipo}
                        onChange={handleFormChange}
                        className="bg-slate-100 border border-r-0 border-slate-300 rounded-l-xl px-3 text-xs font-bold text-slate-700 focus:outline-none"
                      >
                        <option value="V">V-</option>
                        <option value="E">E-</option>
                      </select>
                      <input
                        type="text"
                        name="cedulaNumero"
                        required
                        placeholder="Ej. 27890123"
                        value={formData.cedulaNumero}
                        onChange={handleFormChange}
                        className="w-full bg-slate-50 border border-slate-300 rounded-r-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Nombres */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Nombres Completos <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="nombres"
                      required
                      placeholder="Ej. María Alejandra"
                      value={formData.nombres}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Apellidos */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Apellidos Completos <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="apellidos"
                      required
                      placeholder="Ej. Colmenares Rondón"
                      value={formData.apellidos}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Fecha Nacimiento */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Fecha de Nacimiento <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="fechaNacimiento"
                      required
                      value={formData.fechaNacimiento}
                      onChange={handleFechaNacimientoChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Edad */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Edad (Años)
                    </label>
                    <input
                      type="number"
                      name="edad"
                      placeholder="Ej. 21"
                      value={formData.edad}
                      onChange={handleFormChange}
                      className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-700"
                    />
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Teléfono Celular <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="telefono"
                      required
                      placeholder="Ej. 0414-7890123"
                      value={formData.telefono}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Correo Electrónico */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Correo Electrónico <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="correo"
                      required
                      placeholder="estudiante@uptll.edu.ve"
                      value={formData.correo}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Municipio / Parroquia */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Municipio / Parroquia <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="municipioParroquia"
                      required
                      placeholder="Ej. Infante / Valle de la Pascua"
                      value={formData.municipioParroquia}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Contacto de Emergencia */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Contacto de Emergencia <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="contactoEmergencia"
                      required
                      placeholder="Ej. Pedro Colmenares (Padre)"
                      value={formData.contactoEmergencia}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Teléfono de Emergencia */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Teléfono de Emergencia <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="telefonoEmergencia"
                      required
                      placeholder="Ej. 0426-5551234"
                      value={formData.telefonoEmergencia}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                  {/* Dirección de Habitación */}
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Dirección de Habitación Completa <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="direccionHabitacion"
                      required
                      placeholder="Ej. Calle Guárico, Sector Atascosa, Casa #45, Valle de la Pascua"
                      value={formData.direccionHabitacion}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto focus:bg-white"
                    />
                  </div>

                </div>
              </div>

              {/* SECCIÓN 2: DATOS ACADÉMICOS */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                  <div className="w-8 h-8 rounded-xl bg-vinotinto text-white flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center">
                    <Icons.Academic /> Datos Académicos Universitarios
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  
                  {/* PNF */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Programa Nacional de Formación (PNF) <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="pnf"
                      value={formData.pnf}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-vinotinto focus:ring-2 focus:ring-vinotinto"
                    >
                      {PNF_LIST.map(item => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  {/* Trayecto */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Trayecto <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="trayecto"
                      value={formData.trayecto}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    >
                      <option value="Trayecto I">Trayecto I</option>
                      <option value="Trayecto II">Trayecto II (TSU)</option>
                      <option value="Trayecto III">Trayecto III</option>
                      <option value="Trayecto IV">Trayecto IV (Ingeniería / Licenciatura)</option>
                    </select>
                  </div>

                  {/* Tramo / Semestre */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Tramo / Semestre <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="tramoSemestre"
                      value={formData.tramoSemestre}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    >
                      <option value="Tramo III">Tramo III</option>
                      <option value="Tramo VI">Tramo VI</option>
                      <option value="Tramo IX">Tramo IX</option>
                      <option value="Tramo XII">Tramo XII</option>
                    </select>
                  </div>

                  {/* Sección */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Sección <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="seccion"
                      required
                      placeholder="Ej. M-01 / N-02"
                      value={formData.seccion}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Turno */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Turno <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="turno"
                      value={formData.turno}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    >
                      <option value="Mañana">Mañana</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Nocturno">Nocturno</option>
                      <option value="Fin de Semana">Fin de Semana</option>
                    </select>
                  </div>

                  {/* Período Académico */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Período Académico
                    </label>
                    <input
                      type="text"
                      name="periodoAcademico"
                      value={formData.periodoAcademico}
                      onChange={handleFormChange}
                      className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-700"
                    />
                  </div>

                  {/* Índice Académico */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Índice Acumulado (0-20) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max="20"
                      name="indiceAcademico"
                      required
                      placeholder="Ej. 17.50"
                      value={formData.indiceAcademico}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Unidades de Crédito Aprobadas */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      U.C. Aprobadas <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="ucAprobadas"
                      required
                      placeholder="Ej. 95"
                      value={formData.ucAprobadas}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Modalidad de Práctica */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Modalidad de Práctica Profesional <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="modalidadPractica"
                      value={formData.modalidadPractica}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    >
                      <option value="Regular (Presencial)">Regular (Presencial en Entidad Receptora)</option>
                      <option value="Acreditación por Experiencia Laboral">Acreditación por Experiencia Laboral Comprobada</option>
                      <option value="Proyecto Sociointegrador Asociado">Asociada a Proyecto Sociointegrador</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* SECCIÓN 3: ENTIDAD RECEPTORA */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                  <div className="w-8 h-8 rounded-xl bg-vinotinto text-white flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center">
                    <Icons.Building /> Datos de la Entidad Receptora (Empresa / Institución)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  
                  {/* Nombre Empresa */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Nombre o Razón Social <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="empresaNombre"
                      required
                      placeholder="Ej. Alcaldía del Municipio Leonardo Infante / Agropecuaria La Pascua C.A."
                      value={formData.empresaNombre}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* RIF Empresa */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      RIF de la Empresa/Institución <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="empresaRif"
                      required
                      placeholder="Ej. G-20000123-4"
                      value={formData.empresaRif}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Tipo Entidad */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Tipo de Institución <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="empresaTipo"
                      value={formData.empresaTipo}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    >
                      <option value="Pública">Pública (Gubernamental/Estatal)</option>
                      <option value="Privada">Privada</option>
                      <option value="Comunal">Comunal / Consejo Comunal</option>
                      <option value="Mixta">Mixta</option>
                    </select>
                  </div>

                  {/* Departamento */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Departamento / Área Asignada <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="empresaDepartamento"
                      required
                      placeholder="Ej. Dirección de Tecnologías / Administración"
                      value={formData.empresaDepartamento}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Teléfono Empresa */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Teléfono Institucional <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="empresaTelefono"
                      required
                      placeholder="Ej. 0238-7621122"
                      value={formData.empresaTelefono}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Dirección Fiscal Empresa */}
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Dirección Fiscal de la Empresa/Institución <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="empresaDireccion"
                      required
                      placeholder="Ej. Av. Rómulo Gallegos, Edificio Centro Empresarial, Piso 3, Valle de la Pascua"
                      value={formData.empresaDireccion}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Tutor Empresarial - Nombre */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Nombres y Apellidos Tutor Empresarial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="tutorNombre"
                      required
                      placeholder="Ej. Ing. Luis Fernando Silva"
                      value={formData.tutorNombre}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Tutor Empresarial - Cédula */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Cédula del Tutor Empresarial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="tutorCedula"
                      required
                      placeholder="Ej. V-15678901"
                      value={formData.tutorCedula}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Tutor Empresarial - Cargo */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Cargo del Tutor Empresarial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="tutorCargo"
                      required
                      placeholder="Ej. Director de Informática"
                      value={formData.tutorCargo}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Tutor Empresarial - Contacto */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Teléfono y Correo del Tutor Empresarial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="tutorContacto"
                      required
                      placeholder="Ej. 0414-3334455 / lsilva@empresa.gob.ve"
                      value={formData.tutorContacto}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Fecha Inicio Tentativa */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Fecha Inicio Tentativa <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="fechaTentativaInicio"
                      required
                      value={formData.fechaTentativaInicio}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Fecha Culminación Tentativa */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Fecha Culminación Tentativa <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="fechaTentativaFin"
                      required
                      value={formData.fechaTentativaFin}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Horario Propuesto */}
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Horario Propuesto de Prácticas <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="horarioPropuesto"
                      required
                      placeholder="Ej. Lunes a Viernes de 8:00 AM a 12:00 PM y de 1:00 PM a 4:00 PM"
                      value={formData.horarioPropuesto}
                      onChange={handleFormChange}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                </div>
              </div>

              {/* Barra de Acción de Envío */}
              <div className="flex flex-col sm:flex-row items-center justify-between bg-white rounded-2xl p-6 shadow-sm border border-slate-200 gap-4">
                <p className="text-xs text-slate-500">
                  Coordinadora General de Prácticas Profesionales: <strong className="text-slate-800">Dra. Adriana Acosta</strong>
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-vinotinto to-vinotinto-hover text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <span>Formalizando Solicitud...</span>
                  ) : (
                    <>
                      <Icons.Check /> Guardar y Generar Planilla Oficial
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        )}

        {/* ========================================================= */}
        {/* PESTAÑA 2: CONSULTAR Y VER PLANILLA OFICIAL                */}
        {/* ========================================================= */}
        {activeTab === 'lookup' && (
          <div className="space-y-6">
            
            {/* Encabezado de Búsqueda */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 no-print">
              <span className="text-[11px] font-bold uppercase text-vinotinto">UPTLL Juana Ramírez — Valle de la Pascua</span>
              <h2 className="text-lg font-black text-slate-900 mt-0.5">
                Consultar e Imprimir Planilla Oficial de Solicitud
              </h2>
              <p className="text-xs text-slate-600 mb-4">
                Ingrese la Cédula de Identidad del estudiante para cargar la planilla institucional oficial en modo de solo lectura.
              </p>

              <form onSubmit={handleSearchCedula} className="flex flex-col sm:flex-row gap-3 max-w-xl">
                <div className="flex flex-1">
                  <select
                    value={searchCedulaTipo}
                    onChange={(e) => setSearchCedulaTipo(e.target.value)}
                    className="bg-slate-100 border border-r-0 border-slate-300 rounded-l-xl px-3 text-xs font-bold text-slate-700"
                  >
                    <option value="V">V-</option>
                    <option value="E">E-</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Número de Cédula..."
                    value={searchCedulaNumero}
                    onChange={(e) => setSearchCedulaNumero(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-r-xl px-3 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-vinotinto hover:bg-vinotinto-dark text-white font-bold text-xs uppercase rounded-xl shadow transition-all flex items-center justify-center gap-2"
                >
                  <Icons.Search /> Consultar
                </button>
              </form>

              {searchResultMsg && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs font-bold">
                  ⚠️ {searchResultMsg}
                </div>
              )}
            </div>

            {/* Componente de Vista Imprimible */}
            {currentPlanilla ? (
              <PlanillaOficial 
                record={currentPlanilla} 
                systemConfig={systemConfig}
                onReset={() => setCurrentPlanilla(null)} 
              />
            ) : (
              !searchResultMsg && (
                <div className="bg-slate-100 rounded-2xl p-12 text-center border-2 border-dashed border-slate-300 text-slate-500 no-print">
                  <Icons.Search />
                  <p className="mt-2 text-xs font-bold">
                    Consulte una cédula registrada para desplegar la planilla oficial lista para impresión.
                  </p>
                </div>
              )
            )}

          </div>
        )}

        {/* ========================================================= */}
        {/* PESTAÑA 3: PANEL ADMINISTRATIVO (DRA. ADRIANA ACOSTA)      */}
        {/* ========================================================= */}
        {activeTab === 'admin' && (
          <div>
            {!isAdminAuth ? (
              /* Acceso con Contraseña Maestra */
              <div className="max-w-md mx-auto my-12 bg-white rounded-2xl p-8 shadow-xl border border-slate-200 text-center">
                <div className="w-16 h-16 bg-vinotinto-subtle text-vinotinto rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icons.Lock />
                </div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-gold-dark block">Acceso Restringido</span>
                <h2 className="text-xl font-black text-slate-900 mt-1">
                  Coordinación Principal
                </h2>
                <p className="text-xs text-slate-500 mt-1 mb-6">
                  Dra. Adriana Acosta — Sistema de Gestión de Prácticas Profesionales
                </p>

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <input
                    type="password"
                    placeholder="Contraseña de Administrador"
                    value={adminPassInput}
                    onChange={(e) => setAdminPassInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-vinotinto text-center font-mono font-bold"
                  />
                  {adminPassError && (
                    <p className="text-xs text-red-600 font-bold">{adminPassError}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-3 bg-vinotinto hover:bg-vinotinto-dark text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition-all"
                  >
                    Ingresar al Control Administrador
                  </button>
                </form>

                <div className="mt-6 pt-4 border-t border-slate-100 text-left">
                  <p className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    🔑 <strong>Clave maestra predeterminada:</strong> <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded font-bold">ADMIN2026</code>. Podrá modificar la contraseña una vez iniciada la sesión.
                  </p>
                </div>
              </div>
            ) : (
              /* Panel Administrativo Autenticado */
              <div className="space-y-6">
                
                {/* Controles Superiores de Administración */}
                <div className="bg-navy text-white rounded-2xl p-6 shadow-md border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-gold-accent text-vinotinto-dark rounded-md font-black text-[10px]">
                        COORDINADORA PRINCIPAL
                      </span>
                      <span className="text-xs text-slate-300">| Dra. Adriana Acosta</span>
                    </div>
                    <h2 className="text-xl font-black text-white mt-1">
                      Consola General de Control y Asignaciones
                    </h2>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setShowConfigModal(true)}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-xs font-bold text-slate-200 rounded-xl border border-slate-600 transition-all flex items-center gap-1"
                    >
                      <Icons.Gear /> Configurar Encabezados
                    </button>
                    <button
                      onClick={() => setShowChangePassModal(true)}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-xs font-bold text-slate-200 rounded-xl border border-slate-600 transition-all"
                    >
                      🔑 Cambiar Clave
                    </button>
                    <button
                      onClick={() => setIsAdminAuth(false)}
                      className="px-3 py-2 bg-red-900/40 hover:bg-red-800/60 text-xs font-bold text-red-200 rounded-xl border border-red-700/50 transition-all"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                </div>

                {/* Tarjetas de Estadísticas */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Inscritos</span>
                    <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm border-l-4 border-l-emerald-600">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Aprobadas</span>
                    <div className="text-2xl font-black text-emerald-700 mt-1">{stats.aprobadas}</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm border-l-4 border-l-amber-500">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-wider">Pendientes</span>
                    <div className="text-2xl font-black text-amber-700 mt-1">{stats.pendientes}</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm border-l-4 border-l-red-600">
                    <span className="text-[10px] font-black text-red-600 uppercase tracking-wider">Con Observaciones</span>
                    <div className="text-2xl font-black text-red-700 mt-1">{stats.observaciones}</div>
                  </div>
                </div>

                {/* Filtros y Exportación */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
                  
                  {/* Búsqueda */}
                  <div className="w-full md:w-72">
                    <input
                      type="text"
                      placeholder="Buscar por cédula, nombre, código o empresa..."
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-semibold focus:ring-2 focus:ring-vinotinto"
                    />
                  </div>

                  {/* Filtros */}
                  <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <div>
                      <select
                        value={adminPnfFilter}
                        onChange={(e) => setAdminPnfFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-700"
                      >
                        <option value="Todos">Todos los PNF</option>
                        {PNF_LIST.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <select
                        value={adminStatusFilter}
                        onChange={(e) => setAdminStatusFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-700"
                      >
                        <option value="Todos">Todos los Estatus</option>
                        <option value="Pendiente">Pendientes</option>
                        <option value="Aprobada">Aprobadas</option>
                        <option value="Con Observaciones">Con Observaciones</option>
                      </select>
                    </div>

                    <button
                      onClick={handleExportCSV}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow transition-all flex items-center gap-1.5"
                    >
                      <Icons.Download /> Exportar Excel/CSV
                    </button>

                  </div>

                </div>

                {/* Tabla de Registros */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider">
                          <th className="p-4">Cédula / Estudiante</th>
                          <th className="p-4">PNF / Trayecto / Tramo</th>
                          <th className="p-4">Empresa / Tutor Empresarial</th>
                          <th className="p-4">Tutor Académico Asignado</th>
                          <th className="p-4 text-center">Estatus</th>
                          <th className="p-4 text-center">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRecords.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="p-8 text-center text-slate-400 font-semibold">
                              No existen preinscripciones registradas coincidentes con los filtros.
                            </td>
                          </tr>
                        ) : (
                          filteredRecords.map((rec) => (
                            <tr key={rec.cedulaCompleta} className="hover:bg-slate-50 transition-colors">
                              
                              {/* Estudiante */}
                              <td className="p-4">
                                <div className="font-bold text-slate-900">{rec.nombres} {rec.apellidos}</div>
                                <div className="text-slate-500 font-mono text-[11px] font-bold">{rec.cedulaCompleta}</div>
                                <div className="text-slate-400 text-[10px]">{rec.telefono} | {rec.correo}</div>
                              </td>

                              {/* PNF */}
                              <td className="p-4">
                                <span className="font-bold text-vinotinto block">{rec.pnf}</span>
                                <span className="text-slate-600">{rec.trayecto} ({rec.tramoSemestre})</span>
                                <div className="text-slate-400 text-[10px]">Sección: {rec.seccion}</div>
                              </td>

                              {/* Empresa */}
                              <td className="p-4">
                                <div className="font-bold text-slate-800">{rec.empresaNombre}</div>
                                <div className="text-slate-500 text-[11px]">RIF: {rec.empresaRif}</div>
                                <div className="text-slate-400 text-[10px]">Tutor: {rec.tutorNombre || 'Sin asignar'}</div>
                              </td>

                              {/* Tutor Académico */}
                              <td className="p-4">
                                <span className="font-semibold text-slate-800 block">
                                  {rec.tutorAcademicoAsignado || 'Por Asignar'}
                                </span>
                              </td>

                              {/* Estatus */}
                              <td className="p-4 text-center">
                                <select
                                  value={rec.estatus || 'Pendiente'}
                                  onChange={(e) => handleQuickStatusChange(rec, e.target.value)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border focus:outline-none ${
                                    rec.estatus === 'Aprobada' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                                    rec.estatus === 'Con Observaciones' ? 'bg-red-50 text-red-800 border-red-300' :
                                    'bg-amber-50 text-amber-800 border-amber-300'
                                  }`}
                                >
                                  <option value="Pendiente">⏳ Pendiente</option>
                                  <option value="Aprobada">✅ Aprobada</option>
                                  <option value="Con Observaciones">⚠️ Con Observaciones</option>
                                </select>
                              </td>

                              {/* Acciones */}
                              <td className="p-4 text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => {
                                      setCurrentPlanilla(rec);
                                      setActiveTab('lookup');
                                    }}
                                    title="Ver Planilla Imprimible"
                                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                                  >
                                    <Icons.Eye />
                                  </button>

                                  <button
                                    onClick={() => {
                                      setEditingRecord({ ...rec });
                                      setShowEditModal(true);
                                    }}
                                    title="Editar Ficha Administrativa"
                                    className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors"
                                  >
                                    <Icons.Edit />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteRecord(rec)}
                                    title="Eliminar Registro"
                                    className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-colors"
                                  >
                                    <Icons.Trash />
                                  </button>
                                </div>
                              </td>

                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* PESTAÑA 4: ACERCA DE & DERECHOS DE AUTOR                   */}
        {/* ========================================================= */}
        {activeTab === 'about' && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 max-w-3xl mx-auto space-y-6">
            <div className="text-center border-b border-slate-100 pb-6">
              <div className="w-20 h-20 bg-vinotinto text-gold-accent rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-5.45 9-12V5l-9-3zm0 4a3 3 0 110 6 3 3 0 010-6zm-7 13.29V11c0-1.1.9-2 2-2h10a2 2 0 012 2v4.29c-3.19.78-6.81 1.71-7 1.71s-3.81-.93-7-1.71z" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                Sistema Oficial de Preinscripción de Prácticas Profesionales
              </h2>
              <p className="text-xs font-bold text-vinotinto uppercase tracking-widest mt-1">
                UPTLL "Juana Ramírez" — Extensión Valle de la Pascua
              </p>
            </div>

            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="p-4 bg-vinotinto-subtle border-l-4 border-vinotinto rounded-r-xl">
                <h3 className="font-bold text-vinotinto text-sm">Créditos de Autoría y Propiedad Intelectual</h3>
                <p className="mt-1 text-slate-800">
                  <strong>Concepción, Diseño Institucional y Dirección:</strong> Dra. Adriana Acosta
                </p>
                <p className="text-slate-600">
                  Coordinadora General de Prácticas Profesionales y Pasantías • UPTLL "Juana Ramírez".
                </p>
              </div>

              <p>
                Esta plataforma web ha sido creada para automatizar la recepción de fichas técnicas de prácticas profesionales, la generación inmediata de planillas oficiales estandarizadas e imprimibles, y la custodia centralizada de expedientes académicos de la Extensión Valle de la Pascua.
              </p>

              <div className="border-t border-slate-100 pt-4 text-center">
                <p className="font-bold text-slate-900 text-xs">
                  © 2026 Dra. Adriana Acosta — Todos los derechos reservados.
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Queda prohibida su reproducción o modificación no autorizada fuera del ámbito institucional de la UPTLL.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ========================================================= */}
      {/* MODAL DE EDICIÓN (ADMINISTRADOR)                          */}
      {/* ========================================================= */}
      {showEditModal && editingRecord && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-vinotinto">
                Edición Administrativa de Ficha (Dra. Adriana Acosta)
              </h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-base">✕</button>
            </div>

            <form onSubmit={handleSaveAdminEdit} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700">Nombres Estudiante</label>
                  <input
                    type="text"
                    value={editingRecord.nombres || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, nombres: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Apellidos Estudiante</label>
                  <input
                    type="text"
                    value={editingRecord.apellidos || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, apellidos: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">PNF</label>
                  <select
                    value={editingRecord.pnf || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, pnf: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-bold"
                  >
                    {PNF_LIST.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Tutor Académico Asignado</label>
                  <input
                    type="text"
                    placeholder="Ej. Prof. Manuel Rodríguez"
                    value={editingRecord.tutorAcademicoAsignado || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, tutorAcademicoAsignado: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-bold text-vinotinto"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Empresa Receptora</label>
                  <input
                    type="text"
                    value={editingRecord.empresaNombre || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, empresaNombre: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Estatus de Solicitud</label>
                  <select
                    value={editingRecord.estatus || 'Pendiente'}
                    onChange={(e) => setEditingRecord({...editingRecord, estatus: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-bold"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Aprobada">Aprobada</option>
                    <option value="Con Observaciones">Con Observaciones</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Observaciones Administrativas de la Coordinación</label>
                <textarea
                  rows="3"
                  placeholder="Ingrese indicaciones o requerimientos para el estudiante..."
                  value={editingRecord.observacionesAdmin || ''}
                  onChange={(e) => setEditingRecord({...editingRecord, observacionesAdmin: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 mt-1 font-medium"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-vinotinto hover:bg-vinotinto-dark text-white font-bold rounded-xl shadow"
                >
                  Guardar Modificaciones
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIGURACIÓN (PERSONALIZACIÓN DE ENCABEZADO Y FIRMAS) */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-vinotinto border-b border-slate-100 pb-2">
              Personalización Institucional de Planilla
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre Coordinadora Principal</label>
                <input
                  type="text"
                  value={systemConfig.coordinadoraNombre}
                  onChange={(e) => setSystemConfig({...systemConfig, coordinadoraNombre: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cargo Oficial Firma</label>
                <input
                  type="text"
                  value={systemConfig.coordinadoraCargo}
                  onChange={(e) => setSystemConfig({...systemConfig, coordinadoraCargo: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cláusula de Compromiso</label>
                <textarea
                  rows="3"
                  value={systemConfig.clausulaCompromiso}
                  onChange={(e) => setSystemConfig({...systemConfig, clausulaCompromiso: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                ></textarea>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setShowConfigModal(false);
                  showToast('Configuración institucional guardada.');
                }}
                className="px-5 py-2 bg-vinotinto text-white font-bold rounded-xl text-xs"
              >
                Aplicar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA CAMBIAR CONTRASEÑA MAESTRA */}
      {showChangePassModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-vinotinto mb-2">
              Modificar Clave Maestra
            </h3>
            <form onSubmit={handleUpdateMasterPass} className="space-y-4">
              <input
                type="password"
                placeholder="Nueva contraseña..."
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-vinotinto"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowChangePassModal(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-vinotinto text-white text-xs font-bold rounded-lg shadow"
                >
                  Actualizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pie de Página */}
      <footer className="bg-navy text-slate-400 text-xs py-6 px-4 text-center border-t border-slate-800 mt-auto no-print">
        <p className="font-bold text-slate-200">
          © 2026 Dra. Adriana Acosta — Todos los derechos reservados.
        </p>
        <p className="mt-1 text-slate-400">
          Universidad Politécnica Territorial de los Llanos "Juana Ramírez" • Extensión Valle de la Pascua, Estado Guárico.
        </p>
      </footer>

    </div>
  );
}

// =====================================================================
// COMPONENTE DE PLANILLA OFICIAL IMPRIMIBLE
// =====================================================================
function PlanillaOficial({ record, systemConfig, onReset }) {
  return (
    <div className="space-y-4">
      
      {/* Barra de Herramientas */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg font-bold">
            🔒 Registro Oficial Custodiado
          </span>
          <span>Código: <strong>{record.codigoRegistro}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-5 py-2.5 bg-vinotinto hover:bg-vinotinto-dark text-white font-bold text-xs uppercase rounded-xl shadow transition-all flex items-center gap-2"
          >
            <Icons.Printer /> Imprimir / PDF
          </button>
          <button
            onClick={onReset}
            className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-all"
          >
            Cerrar Planilla
          </button>
        </div>
      </div>

      {/* Bloque del Documento Oficial Imprimible */}
      <div id="printable-sheet" className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-300 max-w-4xl mx-auto text-slate-900 leading-tight">
        
        {/* Escudo de Encabezado y Texto Institucional */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="flex items-start justify-between gap-4">
            
            {/* Texto Oficial Izquierdo */}
            <div className="text-left space-y-0.5 font-serif-inst">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-800">
                República Bolivariana de Venezuela
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-800">
                Ministerio del Poder Popular para la Educación Universitaria
              </p>
              <h2 className="text-xs font-black uppercase text-vinotinto tracking-tight">
                Universidad Politécnica Territorial de los Llanos "Juana Ramírez"
              </h2>
              <p className="text-[10px] font-bold text-slate-700">
                Extensión Valle de la Pascua — Estado Guárico
              </p>
              <p className="text-[10px] font-extrabold text-slate-900 uppercase">
                Coordinación General de Prácticas Profesionales y Pasantías
              </p>
            </div>

            {/* Marco para Foto y Código a la Derecha */}
            <div className="flex items-center gap-4">
              
              {/* Marco para Foto Carnet */}
              <div className="w-20 h-24 border-2 border-dashed border-slate-400 rounded flex flex-col items-center justify-center text-[9px] text-slate-400 font-bold text-center p-1 bg-slate-50">
                <span>FOTO CARNET</span>
                <span className="text-[8px] font-normal text-slate-400 mt-1">(Consignar)</span>
              </div>

              <div className="text-right flex flex-col items-end">
                <div className="w-12 h-12 border border-vinotinto rounded-full flex items-center justify-center p-1 mb-1">
                  <svg className="w-8 h-8 text-vinotinto" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-5.45 9-12V5l-9-3zm0 4a3 3 0 110 6 3 3 0 010-6zm-7 13.29V11c0-1.1.9-2 2-2h10a2 2 0 012 2v4.29c-3.19.78-6.81 1.71-7 1.71s-3.81-.93-7-1.71z" />
                  </svg>
                </div>
                <span className="text-[9px] font-mono font-bold bg-slate-100 px-2 py-0.5 border border-slate-300 rounded">
                  N° {record.codigoRegistro}
                </span>
              </div>

            </div>

          </div>
        </div>

        {/* Título del Documento */}
        <div className="text-center my-4">
          <h1 className="text-sm font-black uppercase tracking-wide text-slate-900 underline underline-offset-4 decoration-vinotinto">
            PLANILLA OFICIAL DE PREINSCRIPCIÓN DE PRÁCTICAS PROFESIONALES
          </h1>
          <p className="text-[10px] font-bold text-slate-600 mt-0.5">
            PERÍODO ACADÉMICO: {record.periodoAcademico || systemConfig.periodoVigente}
          </p>
        </div>

        {/* Barra de Estatus y Fecha */}
        <div className="flex justify-between items-center bg-slate-100 border border-slate-300 px-3 py-1.5 rounded mb-4 text-[10px]">
          <div>
            <strong>Emisión de Ficha:</strong> {record.fechaRegistro}
          </div>
          <div>
            <strong>Estatus de Solicitud:</strong>{' '}
            <span className="uppercase font-black text-slate-900">
              {record.estatus || 'PENDIENTE'}
            </span>
          </div>
        </div>

        {/* SECCIÓN I: DATOS PERSONALES */}
        <div className="mb-4">
          <div className="bg-slate-800 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-t">
            I. Datos Personales del Estudiante
          </div>
          <div className="border border-slate-300 border-t-0 p-3 rounded-b text-[10px] grid grid-cols-3 gap-y-2 gap-x-3 bg-white">
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Cédula de Identidad</span>
              <span className="font-bold text-slate-900">{record.cedulaCompleta}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Nombres y Apellidos</span>
              <span className="font-bold text-slate-900">{record.nombres} {record.apellidos}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Fecha Nac. / Edad</span>
              <span className="font-bold text-slate-900">{record.fechaNacimiento} ({record.edad || 'N/A'} Años)</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Teléfono Celular</span>
              <span className="font-bold text-slate-900">{record.telefono}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Correo Electrónico</span>
              <span className="font-bold text-slate-900">{record.correo}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Municipio / Parroquia</span>
              <span className="font-bold text-slate-900">{record.municipioParroquia}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Contacto de Emergencia</span>
              <span className="font-bold text-slate-900">{record.contactoEmergencia} — {record.telefonoEmergencia}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Dirección Habitación</span>
              <span className="font-bold text-slate-900">{record.direccionHabitacion}</span>
            </div>
          </div>
        </div>

        {/* SECCIÓN II: DATOS ACADÉMICOS */}
        <div className="mb-4">
          <div className="bg-slate-800 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-t">
            II. Datos Académicos Universitarios
          </div>
          <div className="border border-slate-300 border-t-0 p-3 rounded-b text-[10px] grid grid-cols-4 gap-y-2 gap-x-3 bg-white">
            <div className="col-span-2">
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Programa (PNF)</span>
              <span className="font-black text-vinotinto">{record.pnf}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Trayecto / Tramo</span>
              <span className="font-bold text-slate-900">{record.trayecto} ({record.tramoSemestre})</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Sección / Turno</span>
              <span className="font-bold text-slate-900">{record.seccion} — {record.turno}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Índice Académico</span>
              <span className="font-bold text-slate-900">{record.indiceAcademico} pts</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">U.C. Aprobadas</span>
              <span className="font-bold text-slate-900">{record.ucAprobadas} U.C.</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Modalidad de Práctica</span>
              <span className="font-bold text-slate-900">{record.modalidadPractica}</span>
            </div>
            <div className="col-span-4 bg-slate-50 p-1.5 rounded border border-slate-200">
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Tutor Académico Asignado por Coordinación:</span>
              <span className="font-black text-slate-900 text-xs">{record.tutorAcademicoAsignado || 'Por Asignar por la Coordinadora Dra. Adriana Acosta'}</span>
            </div>
          </div>
        </div>

        {/* SECCIÓN III: ENTIDAD RECEPTORA */}
        <div className="mb-4">
          <div className="bg-slate-800 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-t">
            III. Entidad Receptora (Empresa / Institución)
          </div>
          <div className="border border-slate-300 border-t-0 p-3 rounded-b text-[10px] grid grid-cols-3 gap-y-2 gap-x-3 bg-white">
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Razón Social</span>
              <span className="font-bold text-slate-900">{record.empresaNombre}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">RIF / Tipo</span>
              <span className="font-bold text-slate-900">{record.empresaRif} ({record.empresaTipo})</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Departamento Asignado</span>
              <span className="font-bold text-slate-900">{record.empresaDepartamento}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Tutor Empresarial</span>
              <span className="font-bold text-slate-900">{record.tutorNombre}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Cédula / Cargo Tutor</span>
              <span className="font-bold text-slate-900">{record.tutorCedula} — {record.tutorCargo}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Contacto Tutor</span>
              <span className="font-bold text-slate-900">{record.tutorContacto}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Fechas Estimadas</span>
              <span className="font-bold text-slate-900">{record.fechaTentativaInicio} al {record.fechaTentativaFin}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[8px] uppercase font-bold">Horario Propuesto</span>
              <span className="font-bold text-slate-900">{record.horarioPropuesto}</span>
            </div>
          </div>
        </div>

        {/* CLÁUSULA DE COMPROMISO */}
        <div className="mb-6 p-2.5 bg-slate-50 border border-slate-300 rounded text-[9px] text-slate-700">
          <strong className="block text-slate-900 font-bold mb-0.5">DECLARACIÓN JURADA Y COMPROMISO DEL PASANTE:</strong>
          <p className="italic">{systemConfig.clausulaCompromiso}</p>
        </div>

        {/* BLOQUE DE FIRMAS Y SELLOS */}
        <div className="mt-12 pt-4 border-t border-slate-300">
          <div className="grid grid-cols-3 gap-6 text-center text-[10px]">
            
            {/* Firma del Estudiante */}
            <div className="flex flex-col justify-end items-center">
              <div className="w-full border-b border-slate-900 mb-1"></div>
              <strong className="block text-slate-900">{record.nombres} {record.apellidos}</strong>
              <span className="text-slate-500 text-[9px]">Firma del Estudiante</span>
              <span className="text-[8px] text-slate-400">C.I. {record.cedulaCompleta}</span>
            </div>

            {/* Firma del Tutor Empresarial */}
            <div className="flex flex-col justify-end items-center">
              <div className="w-full border-b border-slate-900 mb-1"></div>
              <strong className="block text-slate-900">{record.tutorNombre || '______________________'}</strong>
              <span className="text-slate-500 text-[9px]">Tutor Empresarial</span>
              <span className="text-[8px] text-slate-400">Firma y Sello Entidad</span>
            </div>

            {/* Firma de la Coordinadora (Dra. Adriana Acosta) */}
            <div className="flex flex-col justify-end items-center">
              <div className="w-full border-b border-slate-900 mb-1"></div>
              <strong className="block text-slate-900">{systemConfig.coordinadoraNombre}</strong>
              <span className="text-slate-500 text-[9px]">{systemConfig.coordinadoraCargo}</span>
              <span className="text-[8px] text-slate-400">UPTLL Juana Ramírez — Sello</span>
            </div>

          </div>

          {/* Nota Legal de Derechos de Autor */}
          <div className="mt-8 text-center text-[8px] text-slate-500 uppercase tracking-widest border-t border-slate-200 pt-2 font-semibold">
            Autoría y Diseño del Sistema: Dra. Adriana Acosta © 2026 — Todos los derechos reservados • UPTLL Juana Ramírez (Extensión Valle de la Pascua)
          </div>
        </div>

      </div>

    </div>
  );
}

// Montar la Aplicación en el DOM
const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);