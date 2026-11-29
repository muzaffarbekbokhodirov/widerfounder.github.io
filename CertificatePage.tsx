import { useEffect, useState } from 'react';
import { Award, Download, ShieldCheck, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Locale } from '../lib/i18n';

type Certificate = { id: string; learner_name: string; program_title: string; issued_at: string; valid: boolean; score: number | null; certificate_language?: Locale };

const certificateCopy: Record<Locale, { title: string; statement: string; awardText: string; issued: string; score: string; id: string; verification: string; print: string; disclaimer: string; notFound: string; loading: string }> = {
  en: { title:'Certificate of Completion', statement:'This certificate is awarded to', awardText:'for meeting the assessment requirement of the WIDER Professional Sales Program.', issued:'Date of issue', score:'Assessment score', id:'Certificate ID', verification:'Verify this certificate', print:'Print / Save as PDF', disclaimer:'This certificate confirms completion of a WIDER educational program. It is not an external accreditation, degree, or government-issued qualification.', notFound:'Certificate not found or no longer valid.', loading:'Checking certificate…' },
  uz: { title:'Tugatganlik sertifikati', statement:'Ushbu sertifikat quyidagi shaxsga beriladi', awardText:'WIDER Professional Sales dasturining baholash talablarini bajargani uchun berildi.', issued:'Berilgan sana', score:'Imtihon natijasi', id:'Sertifikat ID raqami', verification:'Sertifikatni tekshirish', print:'Chop etish / PDF sifatida saqlash', disclaimer:'Ushbu sertifikat WIDER ta’lim dasturi tugatilganini tasdiqlaydi. U tashqi akkreditatsiya, diplom yoki davlat tomonidan berilgan malaka hujjati emas.', notFound:'Sertifikat topilmadi yoki endi haqiqiy emas.', loading:'Sertifikat tekshirilmoqda…' },
  ru: { title:'Сертификат о завершении', statement:'Настоящий сертификат выдан', awardText:'за выполнение требований итоговой оценки программы профессиональных продаж WIDER.', issued:'Дата выдачи', score:'Результат оценивания', id:'ID сертификата', verification:'Проверить сертификат', print:'Печать / Сохранить как PDF', disclaimer:'Сертификат подтверждает завершение образовательной программы WIDER. Он не является внешней аккредитацией, дипломом или квалификацией государственного образца.', notFound:'Сертификат не найден или больше недействителен.', loading:'Проверка сертификата…' },
};

export function CertificatePage() {
  const { id } = useParams();
  const { interfaceLanguage, explanationLanguage } = useAuth();
  const preferred = explanationLanguage || interfaceLanguage;
  const copy = certificateCopy[preferred];
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase || !id) { setError(copy.notFound); setLoading(false); return; }
      const { data, error: rpcError } = await supabase.rpc('verify_certificate', { p_certificate_id: id });
      if (!active) return;
      const row = Array.isArray(data) ? data[0] : null;
      if (rpcError) setError(rpcError.message);
      else if (!row) setError(copy.notFound);
      else setCertificate(row as Certificate);
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [id, copy.notFound]);

  if (loading) return <div className="container page-container"><p className="muted">{copy.loading}</p></div>;
  if (error || !certificate) return <div className="container page-container"><div className="verify-result-card"><XCircle size={38} /><h1>{error || copy.notFound}</h1><Link to="/certificates" className="inline-link">{copy.verification}</Link></div></div>;

  return <div className="container page-container certificate-page">
    <article className="certificate-document">
      <div className="certificate-topline"><img src="/wider-logo.svg" alt="WIDER" /><span>LEARN MORE. THINK BETTER. GO FURTHER.</span></div>
      <div className="certificate-inner">
        <div className="certificate-award-mark"><Award size={42} /></div>
        <div className="certificate-kicker">WIDER LEARNING PLATFORM</div>
        <h1>{copy.title}</h1>
        <p className="certificate-statement">{copy.statement}</p>
        <h2>{certificate.learner_name}</h2>
        <div className="certificate-divider" />
        <p className="certificate-program">{certificate.program_title}</p>
        <p className="certificate-copy">{copy.awardText}</p>
        <div className="certificate-meta"><div><span>{copy.issued}</span><strong>{new Date(certificate.issued_at).toLocaleDateString(preferred)}</strong></div><div><span>{copy.score}</span><strong>{certificate.score ?? '—'}%</strong></div><div><span>{copy.id}</span><strong>{certificate.id}</strong></div></div>
        <div className="certificate-signature"><span>Muzaffarbek Bokhodirov</span><small>Founder & CEO, WIDER</small></div>
      </div>
      <div className="certificate-bottom"><ShieldCheck size={16} /> {copy.disclaimer}</div>
    </article>
    <div className="certificate-actions"><button className="button button-primary" onClick={() => window.print()}><Download size={16} /> {copy.print}</button><Link to={`/verify/${certificate.id}`} className="button button-secondary">{copy.verification}</Link></div>
  </div>;
}
