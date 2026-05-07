import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Calendar, Shield, RotateCcw, ArrowRight, CheckCircle2, Star } from 'lucide-react'

const features = [
  { icon: Calendar, title: 'Calendario en tiempo real', desc: 'Visualiza y gestiona disponibilidad al instante. Sin conflictos, sin sorpresas.' },
  { icon: RotateCcw, title: 'Reservas recurrentes', desc: 'Configura reservas diarias, semanales o personalizadas con un solo clic.' },
  { icon: Shield, title: 'Seguridad total', desc: 'JWT, rate limiting, protección CSRF/XSS y roles por usuario.' },
  { icon: Zap, title: 'Rendimiento extremo', desc: 'Backend optimizado con PostgreSQL, Redis y concurrencia gestionada.' },
]

const resources = [
  { emoji: '🏸', name: 'Pistas deportivas', count: '12 disponibles' },
  { emoji: '🏢', name: 'Salas de reunión', count: '8 disponibles' },
  { emoji: '🌐', name: 'Espacios compartidos', count: '5 disponibles' },
  { emoji: '💪', name: 'Gimnasios', count: '3 disponibles' },
]

const stats = [
  { value: '10,000+', label: 'Reservas realizadas' },
  { value: '99.9%', label: 'Disponibilidad' },
  { value: '<100ms', label: 'Tiempo de respuesta' },
  { value: '500+', label: 'Usuarios activos' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <Zap size={16} />
            </div>
            <span className="font-bold text-lg">CarlosIza Reservas</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-white/70 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-white/5">
              Iniciar sesión
            </Link>
            <Link to="/register" className="btn-primary !py-2 !px-5 text-sm">
              Empezar gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-purple-600/8 rounded-full blur-[80px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 badge bg-primary-500/10 border border-primary-500/20 text-primary-300 mb-8 px-4 py-2 text-sm">
              <Star size={13} className="fill-current" />
              Sistema de reservas moderno y escalable
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-none">
              Reserva tu espacio
              <br />
              <span className="bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
                en segundos
              </span>
            </h1>

            <p className="text-xl text-white/50 mb-10 max-w-2xl mx-auto leading-relaxed">
              Gestiona pistas deportivas, salas y espacios compartidos con un sistema
              intuitivo, en tiempo real y sin conflictos de reservas.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-base !py-4 !px-8 inline-flex items-center gap-2">
                Comenzar gratis
                <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn-secondary text-base !py-4 !px-8">
                Ver demo
              </Link>
            </div>

            {/* Stats bar */}
            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map(({ value, label }) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="glass rounded-2xl p-5"
                >
                  <div className="text-3xl font-black text-white mb-1">{value}</div>
                  <div className="text-sm text-white/40">{label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Resources section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-black mb-4">Qué puedes reservar</h2>
            <p className="text-white/40 text-lg">Acceso a múltiples tipos de recursos en un único sistema</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {resources.map(({ emoji, name, count }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card text-center hover:border-primary-500/30 transition-all group cursor-pointer"
              >
                <div className="text-5xl mb-4 animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                  {emoji}
                </div>
                <h3 className="font-semibold mb-1 group-hover:text-primary-300 transition-colors">{name}</h3>
                <p className="text-sm text-white/40">{count}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-950/20 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-black mb-4">Todo lo que necesitas</h2>
            <p className="text-white/40 text-lg">Diseñado por ingenieros para equipos que exigen lo mejor</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card hover:border-primary-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-600/20 border border-primary-500/20 flex items-center justify-center mb-4 group-hover:bg-primary-600/30 transition-colors">
                  <Icon size={22} className="text-primary-400" />
                </div>
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-white/50 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-black mb-4">
              Empieza hoy, gratis
            </h2>
            <p className="text-white/40 mb-10 text-lg">
              Sin tarjeta de crédito. Sin límites de tiempo. Sin complicaciones.
            </p>
            <Link to="/register" className="btn-primary text-lg !py-4 !px-10 inline-flex items-center gap-2">
              Crear cuenta gratis
              <ArrowRight size={20} />
            </Link>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-white/30">
              {['Sin compromiso', 'Seguro y privado', 'Soporte incluido'].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-primary-500" />
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-white/30 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 rounded bg-primary-600 flex items-center justify-center">
            <Zap size={11} />
          </div>
          <span className="font-semibold text-white/60">CarlosIza Reservas</span>
        </div>
        <p>© {new Date().getFullYear()} CarlosIza Reservas. Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}
