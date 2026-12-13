import { useEffect } from 'react';
import { useNavigate } from '@/lib/router-compat';
export default function UserManagementPage(){const navigate=useNavigate();useEffect(()=>navigate('/admin?tab=users',{replace:true}),[navigate]);return <p role="status" className="py-16 text-center">جارٍ فتح إدارة المستخدمين…</p>;}
