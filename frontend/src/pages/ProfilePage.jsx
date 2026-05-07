import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Phone, Lock, Save, Camera, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'
import useAuthStore from '../store/authStore'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

const profileSchema = z.object({
  first_name: z.string().min(2, 'Mínimo 2 caracteres'),
  last_name: z.string().min(2, 'Mínimo 2 caracteres'),
  phone: z.string().optional(),
})

const passwordSchema = z.object({
  old_password: z.string().min(1, 'Introduce tu contraseña actual'),
  new_password: z.string().min(8, 'Mínimo 8 caracteres'),
  confirm_password: z.string(),
}).refine((d) => d.new_password === d.confirm_password, {
  path: ['confirm_password'],
  message: 'Las contraseñas no coinciden',
})

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const fileInputRef = useRef(null)

  const {
    register: regProfile,
    handleSubmit: handleProfile,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.phone || '',
    },
  })

  const {
    register: regPassword,
    handleSubmit: handlePassword,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm({ resolver: zodResolver(passwordSchema) })

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten imágenes.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen no puede superar 5 MB.')
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setAvatarPreview(previewUrl)

    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      const { data: updated } = await authApi.updateProfile(formData)
      updateUser(updated)
      toast.success('Foto de perfil actualizada.')
    } catch {
      setAvatarPreview(null)
    }
    setUploadingAvatar(false)
  }

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('avatar', '')
      const { data: updated } = await authApi.updateProfile(formData)
      updateUser(updated)
      setAvatarPreview(null)
      toast.success('Foto de perfil eliminada.')
    } catch {}
    setUploadingAvatar(false)
  }

  const currentAvatar = avatarPreview || user?.avatar_url

  const onSaveProfile = async (data) => {
    setSavingProfile(true)
    try {
      const { data: updated } = await authApi.updateProfile(data)
      updateUser(updated)
      toast.success('Perfil actualizado.')
    } catch {}
    setSavingProfile(false)
  }

  const onChangePassword = async (data) => {
    setSavingPassword(true)
    try {
      await authApi.changePassword({
        old_password: data.old_password,
        new_password: data.new_password,
      })
      toast.success('Contraseña cambiada correctamente.')
      resetPassword()
    } catch {}
    setSavingPassword(false)
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-black">Mi perfil</h1>
        <p className="text-white/40 mt-1">Gestiona tu información personal</p>
      </div>

      {/* Avatar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card flex items-center gap-6"
      >
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary-600/30 border border-primary-500/30 flex items-center justify-center">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-black text-primary-300">
                {user?.first_name?.[0]?.toUpperCase()}
              </span>
            )}
          </div>
          {uploadingAvatar && (
            <div className="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          )}
        </div>

        <div>
          <div className="font-bold text-lg">{user?.first_name} {user?.last_name}</div>
          <div className="text-white/40 text-sm mb-3">{user?.email}</div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="btn-secondary !py-1.5 !px-3 text-xs flex items-center gap-1.5"
            >
              <Camera size={13} />
              Cambiar foto
            </button>
            {currentAvatar && (
              <button
                onClick={handleRemoveAvatar}
                disabled={uploadingAvatar}
                className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors"
                title="Eliminar foto"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Profile form */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h2 className="font-bold text-lg mb-5 flex items-center gap-2">
          <User size={18} className="text-primary-400" />
          Información personal
        </h2>
        <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/60 mb-1.5">Nombre</label>
              <input type="text" {...regProfile('first_name')} className="input-field" />
              {profileErrors.first_name && (
                <p className="text-red-400 text-xs mt-1">{profileErrors.first_name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-white/60 mb-1.5">Apellidos</label>
              <input type="text" {...regProfile('last_name')} className="input-field" />
              {profileErrors.last_name && (
                <p className="text-red-400 text-xs mt-1">{profileErrors.last_name.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/60 mb-1.5">
              <Mail size={13} className="inline mr-1" />Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="input-field opacity-50 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/60 mb-1.5">
              <Phone size={13} className="inline mr-1" />Teléfono (opcional)
            </label>
            <input
              type="tel"
              {...regProfile('phone')}
              className="input-field"
              placeholder="+34 600 000 000"
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2">
            <Save size={16} />
            {savingProfile ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </motion.div>

      {/* Password form */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h2 className="font-bold text-lg mb-5 flex items-center gap-2">
          <Lock size={18} className="text-primary-400" />
          Cambiar contraseña
        </h2>
        <form onSubmit={handlePassword(onChangePassword)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/60 mb-1.5">Contraseña actual</label>
            <input
              type="password"
              {...regPassword('old_password')}
              className="input-field"
              placeholder="••••••••"
            />
            {passwordErrors.old_password && (
              <p className="text-red-400 text-xs mt-1">{passwordErrors.old_password.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-white/60 mb-1.5">Nueva contraseña</label>
            <input
              type="password"
              {...regPassword('new_password')}
              className="input-field"
              placeholder="Mínimo 8 caracteres"
            />
            {passwordErrors.new_password && (
              <p className="text-red-400 text-xs mt-1">{passwordErrors.new_password.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-white/60 mb-1.5">Confirmar nueva contraseña</label>
            <input
              type="password"
              {...regPassword('confirm_password')}
              className="input-field"
              placeholder="••••••••"
            />
            {passwordErrors.confirm_password && (
              <p className="text-red-400 text-xs mt-1">{passwordErrors.confirm_password.message}</p>
            )}
          </div>
          <button type="submit" disabled={savingPassword} className="btn-primary flex items-center gap-2">
            <Lock size={16} />
            {savingPassword ? 'Cambiando...' : 'Cambiar contraseña'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
