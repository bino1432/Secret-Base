import type { Lang } from "./i18n";

/*
 * RASCUNHO dos Termos de Uso e da Política de Privacidade, escrito para servir de ponto de partida.
 * NÃO é aconselhamento jurídico: revise o texto (de preferência com alguém da área) antes de abrir
 * o app ao público, e preencha os dados abaixo.
 */

/** TODO: quem opera o serviço (pessoa física ou empresa) — aparece como controlador dos dados (LGPD). */
export const LEGAL_OPERATOR = "[NOME DO RESPONSÁVEL PELO SERVIÇO]";
/** TODO: e-mail para pedidos de privacidade e dúvidas sobre os termos. */
export const LEGAL_CONTACT = "[E-MAIL DE CONTATO]";
/** Data da última revisão dos textos (AAAA-MM-DD). Atualize ao mudar qualquer parte. */
export const LEGAL_UPDATED = "2026-12-19";

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] };

const terms: Record<Lang, LegalDoc> = {
  pt: {
    title: "Termos de uso",
    intro: `Estes termos regem o uso do Secret Base, um aplicativo de gestão de tarefas em quadros, oferecido por ${LEGAL_OPERATOR}. Ao criar uma conta você concorda com eles.`,
    sections: [
      { heading: "1. O serviço", paragraphs: ["O Secret Base permite criar projetos, organizar colunas e mover cartões de tarefa. O serviço pode mudar, ganhar ou perder funcionalidades com o tempo."] },
      { heading: "2. Sua conta", paragraphs: ["Você precisa informar um nome, um e-mail válido e uma senha. Mantenha sua senha em segredo: você é responsável pelo que for feito com a sua conta.", "Você pode alterar seus dados ou excluir a conta a qualquer momento na página de Perfil."] },
      { heading: "3. Uso aceitável", paragraphs: ["Não use o serviço para atividades ilegais, para guardar ou distribuir conteúdo que viole direitos de terceiros, nem para tentar acessar dados de outras pessoas, sobrecarregar ou atacar o sistema."] },
      { heading: "4. Seu conteúdo", paragraphs: ["Os projetos, colunas e cartões que você cria continuam sendo seus. Nós só os armazenamos e exibimos para você prestar o serviço."] },
      { heading: "5. Disponibilidade e garantias", paragraphs: ["O serviço é oferecido \"no estado em que se encontra\", sem garantia de funcionamento ininterrupto ou livre de erros. Faça cópias do que for importante para você."] },
      { heading: "6. Responsabilidade", paragraphs: ["Na extensão permitida pela lei, não nos responsabilizamos por perdas indiretas decorrentes do uso ou da impossibilidade de uso do serviço. Nada nestes termos afasta direitos que o Código de Defesa do Consumidor garanta a você."] },
      { heading: "7. Encerramento", paragraphs: ["Você pode excluir sua conta quando quiser. Podemos suspender contas que violem estes termos."] },
      { heading: "8. Mudanças e lei aplicável", paragraphs: ["Podemos atualizar estes termos; a data no topo indica a última versão. Mudanças relevantes serão comunicadas. Estes termos seguem as leis do Brasil.", `Dúvidas: ${LEGAL_CONTACT}.`] },
    ],
  },
  en: {
    title: "Terms of use",
    intro: `These terms govern the use of Secret Base, a board-based task management app provided by ${LEGAL_OPERATOR}. By creating an account you agree to them.`,
    sections: [
      { heading: "1. The service", paragraphs: ["Secret Base lets you create projects, organize columns and move task cards. The service may change and gain or lose features over time."] },
      { heading: "2. Your account", paragraphs: ["You must provide a name, a valid email and a password. Keep your password secret: you are responsible for what is done with your account.", "You can change your details or delete your account at any time on the Profile page."] },
      { heading: "3. Acceptable use", paragraphs: ["Do not use the service for illegal activities, to store or distribute content that infringes the rights of others, or to try to access other people's data, overload or attack the system."] },
      { heading: "4. Your content", paragraphs: ["The projects, columns and cards you create remain yours. We only store and display them to provide the service."] },
      { heading: "5. Availability and warranties", paragraphs: ["The service is provided \"as is\", with no guarantee of uninterrupted or error-free operation. Keep copies of anything important to you."] },
      { heading: "6. Liability", paragraphs: ["To the extent permitted by law, we are not liable for indirect losses arising from the use of, or inability to use, the service. Nothing in these terms removes rights that consumer protection law grants you."] },
      { heading: "7. Termination", paragraphs: ["You can delete your account whenever you want. We may suspend accounts that violate these terms."] },
      { heading: "8. Changes and governing law", paragraphs: ["We may update these terms; the date at the top shows the latest version. Relevant changes will be communicated. These terms are governed by the laws of Brazil.", `Questions: ${LEGAL_CONTACT}.`] },
    ],
  },
  es: {
    title: "Términos de uso",
    intro: `Estos términos rigen el uso de Secret Base, una aplicación de gestión de tareas en tableros ofrecida por ${LEGAL_OPERATOR}. Al crear una cuenta los aceptas.`,
    sections: [
      { heading: "1. El servicio", paragraphs: ["Secret Base permite crear proyectos, organizar columnas y mover tarjetas de tareas. El servicio puede cambiar y ganar o perder funciones con el tiempo."] },
      { heading: "2. Tu cuenta", paragraphs: ["Debes indicar un nombre, un correo válido y una contraseña. Mantén tu contraseña en secreto: eres responsable de lo que se haga con tu cuenta.", "Puedes cambiar tus datos o eliminar la cuenta en cualquier momento en la página de Perfil."] },
      { heading: "3. Uso aceptable", paragraphs: ["No uses el servicio para actividades ilegales, para guardar o distribuir contenido que infrinja derechos de terceros, ni para intentar acceder a datos de otras personas, sobrecargar o atacar el sistema."] },
      { heading: "4. Tu contenido", paragraphs: ["Los proyectos, columnas y tarjetas que creas siguen siendo tuyos. Solo los almacenamos y mostramos para prestar el servicio."] },
      { heading: "5. Disponibilidad y garantías", paragraphs: ["El servicio se ofrece \"tal cual\", sin garantía de funcionamiento ininterrumpido o libre de errores. Guarda copias de lo que sea importante para ti."] },
      { heading: "6. Responsabilidad", paragraphs: ["En la medida permitida por la ley, no nos responsabilizamos por pérdidas indirectas derivadas del uso o de la imposibilidad de uso del servicio. Nada en estos términos elimina los derechos que te otorga la ley de protección al consumidor."] },
      { heading: "7. Cierre", paragraphs: ["Puedes eliminar tu cuenta cuando quieras. Podemos suspender cuentas que violen estos términos."] },
      { heading: "8. Cambios y ley aplicable", paragraphs: ["Podemos actualizar estos términos; la fecha en la parte superior indica la última versión. Los cambios relevantes se comunicarán. Estos términos se rigen por las leyes de Brasil.", `Dudas: ${LEGAL_CONTACT}.`] },
    ],
  },
};

const privacy: Record<Lang, LegalDoc> = {
  pt: {
    title: "Política de privacidade",
    intro: `Esta política explica quais dados pessoais o Secret Base trata, por quê e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD). O controlador dos dados é ${LEGAL_OPERATOR}.`,
    sections: [
      { heading: "1. Dados que coletamos", paragraphs: ["Conta: nome, e-mail e senha (guardada apenas como hash BCrypt; nunca em texto). Opcionalmente, cargo e um texto \"sobre você\".", "Conteúdo: os projetos, colunas e cartões que você cria.", "Dados técnicos: endereço IP e horário das requisições, usados para segurança (por exemplo, limitar tentativas de login) e registros do servidor.", "No seu navegador (localStorage) guardamos o token de sessão, o tema e o idioma escolhidos. Não usamos cookies de rastreamento nem ferramentas de publicidade."] },
      { heading: "2. Para que usamos", paragraphs: ["Para criar e manter sua conta, autenticar você e mostrar seu conteúdo (execução do contrato — art. 7º, V, da LGPD).", "Para proteger o serviço contra abuso e ataques (legítimo interesse — art. 7º, IX)."] },
      { heading: "3. Compartilhamento", paragraphs: ["Não vendemos nem compartilhamos seus dados com terceiros para fins comerciais. Eles ficam armazenados no servidor onde o serviço é hospedado, contratado por nós apenas para essa finalidade. Podemos fornecer dados se exigido por lei ou ordem judicial."] },
      { heading: "4. Por quanto tempo", paragraphs: ["Guardamos seus dados enquanto sua conta existir. Ao excluir a conta (página de Perfil), sua conta e todo o seu conteúdo são apagados na hora. Cópias de segurança podem manter esses dados por até 30 dias, até serem substituídas. Registros técnicos são mantidos pelo tempo necessário à segurança."] },
      { heading: "5. Seus direitos", paragraphs: ["Pela LGPD (art. 18) você pode: confirmar se tratamos seus dados, acessá-los, corrigi-los, pedir a eliminação, a portabilidade e informações sobre compartilhamento, e revogar consentimentos.", `Você mesmo pode corrigir seus dados e excluir sua conta no Perfil. Para os outros pedidos, escreva para ${LEGAL_CONTACT}. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`] },
      { heading: "6. Segurança", paragraphs: ["Usamos conexão criptografada (HTTPS), senhas com hash, limite de tentativas de login e isolamento entre contas. Nenhum sistema é totalmente imune; se houver um incidente relevante, avisaremos você e a ANPD como prevê a lei."] },
      { heading: "7. Mudanças", paragraphs: ["Podemos atualizar esta política; a data no topo indica a última versão. Mudanças relevantes serão comunicadas."] },
    ],
  },
  en: {
    title: "Privacy policy",
    intro: `This policy explains which personal data Secret Base processes, why, and what your rights are, under Brazil's General Data Protection Law (Law No. 13,709/2018 — LGPD). The data controller is ${LEGAL_OPERATOR}.`,
    sections: [
      { heading: "1. Data we collect", paragraphs: ["Account: name, email and password (stored only as a BCrypt hash, never in plain text). Optionally, a role and an \"about you\" text.", "Content: the projects, columns and cards you create.", "Technical data: IP address and time of requests, used for security (for example, limiting login attempts) and server logs.", "In your browser (localStorage) we store the session token and your chosen theme and language. We do not use tracking cookies or advertising tools."] },
      { heading: "2. Why we use it", paragraphs: ["To create and maintain your account, authenticate you and show your content (performance of a contract — LGPD art. 7, V).", "To protect the service against abuse and attacks (legitimate interest — art. 7, IX)."] },
      { heading: "3. Sharing", paragraphs: ["We do not sell or share your data with third parties for commercial purposes. It is stored on the server where the service is hosted, which we contract only for that purpose. We may disclose data if required by law or court order."] },
      { heading: "4. How long", paragraphs: ["We keep your data while your account exists. When you delete your account (Profile page), your account and all your content are erased immediately. Backups may retain that data for up to 30 days until they are replaced. Technical logs are kept for as long as needed for security."] },
      { heading: "5. Your rights", paragraphs: ["Under the LGPD (art. 18) you can: confirm whether we process your data, access it, correct it, request its deletion, portability and information about sharing, and withdraw consent.", `You can correct your data and delete your account yourself on the Profile page. For other requests, write to ${LEGAL_CONTACT}. You can also file a complaint with Brazil's National Data Protection Authority (ANPD).`] },
      { heading: "6. Security", paragraphs: ["We use encrypted connections (HTTPS), hashed passwords, login attempt limits and isolation between accounts. No system is completely immune; if a relevant incident occurs, we will notify you and the ANPD as required by law."] },
      { heading: "7. Changes", paragraphs: ["We may update this policy; the date at the top shows the latest version. Relevant changes will be communicated."] },
    ],
  },
  es: {
    title: "Política de privacidad",
    intro: `Esta política explica qué datos personales trata Secret Base, por qué y cuáles son tus derechos, según la Ley General de Protección de Datos de Brasil (Ley nº 13.709/2018 — LGPD). El responsable de los datos es ${LEGAL_OPERATOR}.`,
    sections: [
      { heading: "1. Datos que recopilamos", paragraphs: ["Cuenta: nombre, correo y contraseña (guardada solo como hash BCrypt, nunca en texto). Opcionalmente, cargo y un texto \"sobre ti\".", "Contenido: los proyectos, columnas y tarjetas que creas.", "Datos técnicos: dirección IP y hora de las solicitudes, usados para seguridad (por ejemplo, limitar intentos de inicio de sesión) y registros del servidor.", "En tu navegador (localStorage) guardamos el token de sesión y el tema e idioma elegidos. No usamos cookies de seguimiento ni herramientas publicitarias."] },
      { heading: "2. Para qué los usamos", paragraphs: ["Para crear y mantener tu cuenta, autenticarte y mostrar tu contenido (ejecución del contrato — art. 7, V, de la LGPD).", "Para proteger el servicio contra abusos y ataques (interés legítimo — art. 7, IX)."] },
      { heading: "3. Compartición", paragraphs: ["No vendemos ni compartimos tus datos con terceros con fines comerciales. Se almacenan en el servidor donde se aloja el servicio, contratado solo para ese fin. Podemos revelar datos si lo exige la ley o una orden judicial."] },
      { heading: "4. Durante cuánto tiempo", paragraphs: ["Guardamos tus datos mientras tu cuenta exista. Al eliminar la cuenta (página de Perfil), tu cuenta y todo tu contenido se borran de inmediato. Las copias de seguridad pueden conservar esos datos hasta 30 días, hasta ser reemplazadas. Los registros técnicos se guardan el tiempo necesario para la seguridad."] },
      { heading: "5. Tus derechos", paragraphs: ["Según la LGPD (art. 18) puedes: confirmar si tratamos tus datos, acceder a ellos, corregirlos, pedir su eliminación, la portabilidad e información sobre su compartición, y revocar consentimientos.", `Puedes corregir tus datos y eliminar tu cuenta tú mismo en el Perfil. Para otras solicitudes, escribe a ${LEGAL_CONTACT}. También puedes reclamar ante la Autoridad Nacional de Protección de Datos de Brasil (ANPD).`] },
      { heading: "6. Seguridad", paragraphs: ["Usamos conexión cifrada (HTTPS), contraseñas con hash, límite de intentos de inicio de sesión y aislamiento entre cuentas. Ningún sistema es totalmente inmune; si ocurre un incidente relevante, te avisaremos a ti y a la ANPD como exige la ley."] },
      { heading: "7. Cambios", paragraphs: ["Podemos actualizar esta política; la fecha en la parte superior indica la última versión. Los cambios relevantes se comunicarán."] },
    ],
  },
};

export const LEGAL_DOCS = { terms, privacy };
