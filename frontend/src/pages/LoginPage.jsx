import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import useAuthStore from '../store/authStore'
import GoogleLoginButton from '../components/ui/GoogleLoginButton'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Introduce tu contraseña'),
})

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    const success = await login(data)
    if (success) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-16 bg-gradient-to-br from-primary-950 to-surface border-r border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[100px]" />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <Zap size={20} />
          </div>
          <span className="font-bold text-xl">CarlosIza Reservas</span>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-black mb-4 leading-tight">
            Gestiona tus<br />
            <span className="text-primary-400">espacios</span><br />
            con facilidad
          </h2>
          <p className="text-white/40 text-lg leading-relaxed">
            El sistema más avanzado para gestión de reservas en tiempo real.
          </p>
        </div>
        <div className="relative text-sm text-white/30">
          © {new Date().getFullYear()} CarlosIza Reservas
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-10 justify-center">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <Zap size={16} />
            </div>
            <span className="font-bold text-lg">CarlosIza Reservas</span>
          </div>

          <h1 className="text-3xl font-black mb-2">Bienvenido</h1>
          <p className="text-white/40 mb-8">Inicia sesión para continuar</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">
                <Mail size={14} className="inline mr-1.5" />Correo electrónico
              </label>
              <input
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                {...register('email')}
                className="input-field"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-white/70">
                  <Lock size={14} className="inline mr-1.5" />Contraseña
                </label>
                <button type="button" className="text-xs text-primary-400 hover:text-primary-300">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <input
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
                className="input-field"
              />
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full mt-2">
              {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-white/30">o continúa con</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <GoogleLoginButton onSuccess={() => navigate('/dashboard')} />

          <p className="text-center text-white/40 text-sm mt-6">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">
              Regístrate gratis
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
