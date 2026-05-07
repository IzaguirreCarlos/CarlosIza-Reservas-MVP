import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, User, Phone, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import useAuthStore from '../store/authStore'
import GoogleLoginButton from '../components/ui/GoogleLoginButton'

const schema = z.object({
  first_name: z.string().min(2, 'Mínimo 2 caracteres'),
  last_name: z.string().min(2, 'Mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  username: z.string().min(3, 'Mínimo 3 caracteres').regex(/^[\w.@+-]+$/, 'Caracteres no permitidos'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  password_confirm: z.string(),
}).refine((d) => d.password === d.password_confirm, {
  path: ['password_confirm'],
  message: 'Las contraseñas no coinciden',
})

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser, isLoading } = useAuthStore()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    const success = await registerUser(data)
    if (success) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
            <Zap size={16} />
          </div>
          <span className="font-bold text-lg">CarlosIza Reservas</span>
        </div>

        <div className="card">
          <h1 className="text-2xl font-black mb-1">Crear cuenta</h1>
          <p className="text-white/40 mb-6 text-sm">Comienza a gestionar tus reservas</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1">Nombre</label>
                <input type="text" placeholder="Juan" {...register('first_name')} className="input-field" />
                {errors.first_name && <p className="text-red-400 text-xs mt-1">{errors.first_name.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1">Apellidos</label>
                <input type="text" placeholder="García" {...register('last_name')} className="input-field" />
                {errors.last_name && <p className="text-red-400 text-xs mt-1">{errors.last_name.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1">Email</label>
              <input type="email" placeholder="tu@email.com" {...register('email')} className="input-field" />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1">Usuario</label>
              <input type="text" placeholder="juangarcia" {...register('username')} className="input-field" />
              {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1">Teléfono (opcional)</label>
              <input type="tel" placeholder="+34 600 000 000" {...register('phone')} className="input-field" />
            </div>

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1">Contraseña</label>
              <input type="password" placeholder="Mínimo 8 caracteres" {...register('password')} className="input-field" />
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-white/60 mb-1">Confirmar contraseña</label>
              <input type="password" placeholder="••••••••" {...register('password_confirm')} className="input-field" />
              {errors.password_confirm && <p className="text-red-400 text-xs mt-1">{errors.password_confirm.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full mt-2">
              {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-white/30">o regístrate con</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <GoogleLoginButton onSuccess={() => navigate('/dashboard')} label="Registrarse con Google" />

          <p className="text-center text-white/40 text-sm mt-5">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">
              Inicia sesión
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
