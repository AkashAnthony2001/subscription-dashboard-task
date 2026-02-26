import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { setCredentials } from '../store/authSlice.js';
import api from '../api/axios.js';

const registerSchema = Yup.object({
  name: Yup.string()
    .min(2, 'Name must be at least 2 characters')
    .required('Full name is required'),
  email: Yup.string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
});

const fields = [
  { name: 'name',            label: 'Full name',        type: 'text',     placeholder: 'John Doe'         },
  { name: 'email',           label: 'Email address',    type: 'email',    placeholder: 'you@example.com'  },
  { name: 'password',        label: 'Password',         type: 'password', placeholder: '••••••••'         },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', placeholder: '••••••••'         },
];

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    validationSchema: registerSchema,
    onSubmit: async (values, { setStatus, setSubmitting }) => {
      try {
        const { name, email, password } = values;
        const { data } = await api.post('/api/auth/register', { name, email, password });
        dispatch(setCredentials(data.data));
        navigate('/plans');
      } catch (err) {
        if (err.response?.data?.errors) {
          // Map server field errors back into Formik
          const serverErrors = {};
          Object.entries(err.response.data.errors).forEach(([key, msgs]) => {
            serverErrors[key] = Array.isArray(msgs) ? msgs[0] : msgs;
          });
          formik.setErrors(serverErrors);
        } else {
          setStatus(err.response?.data?.message || 'Registration failed. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f172a 70%)' }}>
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>
            <span className="text-white text-2xl font-bold">S</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-slate-400">Start managing your subscriptions today</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 p-8"
          style={{ background: 'rgba(30,41,59,0.8)', backdropFilter: 'blur(12px)' }}>

          {/* Server-level error */}
          {formik.status && (
            <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex items-start gap-3">
              <svg className="w-5 h-5 text-red-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-400 text-sm">{formik.status}</p>
            </div>
          )}

          <form onSubmit={formik.handleSubmit} className="space-y-5" noValidate>
            {fields.map(({ name, label, type, placeholder }) => {
              const touched = formik.touched[name];
              const error = formik.errors[name];
              return (
                <div key={name}>
                  <label htmlFor={name} className="block text-sm font-medium text-slate-300 mb-2">
                    {label}
                  </label>
                  <input
                    id={name}
                    name={name}
                    type={type}
                    placeholder={placeholder}
                    value={formik.values[name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`w-full px-4 py-3 rounded-xl text-white placeholder-slate-500 border focus:outline-none focus:ring-1 transition-all ${
                      touched && error
                        ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500'
                        : touched && !error
                        ? 'border-green-500/50 focus:border-green-500 focus:ring-green-500'
                        : 'border-white/10 focus:border-blue-500 focus:ring-blue-500'
                    }`}
                    style={{ background: 'rgba(15,23,42,0.8)' }}
                  />
                  {touched && error && (
                    <p className="mt-1.5 text-xs text-red-400">{error}</p>
                  )}
                  {touched && !error && formik.values[name] && (
                    <p className="mt-1.5 text-xs text-green-400">✓ Looks good</p>
                  )}
                </div>
              );
            })}

            {/* Password strength hint */}
            {formik.values.password && !formik.errors.password && (
              <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                <p className="text-green-400 text-xs font-medium">✓ Strong password</p>
              </div>
            )}

            <button
              type="submit"
              id="register-submit"
              disabled={formik.isSubmitting}
              className="w-full py-3 px-4 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}
            >
              {formik.isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center mt-6 text-slate-400 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
