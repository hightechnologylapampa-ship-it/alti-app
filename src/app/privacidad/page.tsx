import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, STORE } from "@/lib/config";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: `Cómo ${STORE.name} trata tus datos en la app.`,
};

const UPDATED = "9 de diciembre de 2026";

function H({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mt-7 mb-2 scroll-mt-6 text-lg font-bold text-ink">
      {children}
    </h2>
  );
}

export default function PrivacidadPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Política de privacidad">
        Última actualización: {UPDATED}
      </PageHeader>

      <article className="text-sm leading-relaxed text-muted [&_b]:text-ink [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5">
        <p>
          Esta política explica qué datos recolecta la app de <b>{STORE.name}</b> (sitio web {SITE_URL.replace("https://", "")} y app
          para Android), para qué los usamos y qué derechos tenés. El responsable es {STORE.name}, {STORE.address}.
        </p>

        <H>Qué datos recolectamos</H>
        <ul>
          <li><b>Email</b>: para que puedas ingresar con un código, sin contraseña.</li>
          <li><b>Cuenta de Google</b> (si elegís “Continuar con Google”): solo tu nombre, email y foto de perfil. Nunca vemos tu contraseña.</li>
          <li><b>Perfil</b>: el nombre que elijas mostrar, si sos viajero o de la zona y, si querés, tu ciudad.</li>
          <li><b>Actividad en la app</b>: puntos, compras que registrás con el código del mostrador, canjes, reseñas, publicaciones y “me gusta” en la comunidad.</li>
          <li><b>Datos técnicos mínimos</b>: una cookie de sesión para mantenerte conectado y registros técnicos del servidor (como dirección IP y tipo de navegador) que usamos solo para seguridad y para que la app funcione.</li>
        </ul>
        <p className="mt-2">
          <b>No</b> pedimos tu ubicación, contactos, fotos, cámara ni micrófono. No mostramos publicidad de terceros ni vendemos tus datos.
          Los avisos de comercios aliados que ves en la app los cargamos nosotros y no usan tus datos para segmentarte.
        </p>

        <H>Para qué los usamos</H>
        <ul>
          <li>Darte acceso a tu cuenta y mantener la sesión abierta.</li>
          <li>Sumar y descontar puntos, y entregar los beneficios que canjeás.</li>
          <li>Mostrar tus reseñas y publicaciones con el nombre que elegiste.</li>
          <li>Prevenir fraudes y abusos (por ejemplo, que un código de compra se use dos veces).</li>
        </ul>

        <H>Qué se ve públicamente</H>
        <p>
          Tus reseñas y publicaciones de la comunidad se muestran con tu nombre visible y tu nivel. Tu email, tus puntos y tu historial
          son privados: solo los ves vos y el personal de {STORE.name} cuando hace falta para atenderte.
        </p>

        <H>Con quién los compartimos</H>
        <p>Solo con proveedores que necesitamos para que la app funcione, que los tratan por cuenta nuestra:</p>
        <ul>
          <li><b>Supabase</b>: base de datos, cuentas y envío de los emails de ingreso.</li>
          <li><b>Vercel</b>: alojamiento del sitio.</li>
        </ul>
        <p className="mt-2">
          Las reseñas de Google que mostramos se obtienen de Google y no incluyen datos tuyos. Los botones de Google Maps, Waze,
          WhatsApp e Instagram abren esos servicios, que tienen sus propias políticas. Estos proveedores pueden guardar datos fuera de
          Argentina con medidas de seguridad adecuadas.
        </p>

        <H>Cuánto tiempo los guardamos</H>
        <p>
          Mientras tengas tu cuenta. Si la eliminás, borramos tu perfil, email, puntos, reseñas y publicaciones dentro de los 30 días,
          salvo lo que la ley nos obligue a conservar.
        </p>

        <H>Seguridad</H>
        <p>
          La conexión está cifrada (HTTPS) y cada usuario solo puede leer y modificar sus propios datos. Los puntos solo los puede
          mover el sistema, no se pueden editar a mano.
        </p>

        <H id="eliminar-cuenta">Tus derechos y cómo eliminar tu cuenta</H>
        <p>
          Podés pedir acceso, corrección o eliminación de tus datos cuando quieras, de forma gratuita, según la Ley 25.326 de
          Protección de Datos Personales. Podés cambiar tu nombre y tus datos desde <Link href="/puntos" className="text-brand underline">Mis puntos</Link>.
          Para <b>eliminar tu cuenta y todos tus datos</b>, escribinos por WhatsApp desde el mismo email con el que ingresás:
        </p>
        <Card className="mt-3 space-y-2 text-ink">
          <a href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hola, quiero eliminar mi cuenta de la app de Alti. Mi email es: ")}`} target="_blank" rel="noopener" className="flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
            Pedir eliminación por WhatsApp
          </a>
          <p className="text-center text-xs text-muted">
            WhatsApp {STORE.whatsappDisplay} · Instagram @{STORE.instagram}
          </p>
        </Card>
        <p className="mt-3">
          La Agencia de Acceso a la Información Pública, órgano de control de la Ley 25.326, atiende las denuncias y reclamos por
          incumplimiento de las normas de protección de datos personales.
        </p>

        <H>Menores de edad</H>
        <p>La app no está dirigida a menores de 13 años y no recolectamos sus datos a sabiendas.</p>

        <H>Cambios</H>
        <p>Si cambiamos esta política, actualizamos la fecha de arriba y lo avisamos en Novedades.</p>
      </article>
    </>
  );
}
