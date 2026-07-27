package pucmg.ti4.backend.features.notificacao

import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import pucmg.ti4.backend.features.vacina.VacinaRepository
import pucmg.ti4.backend.features.medicamento.MedicamentoRepository
import pucmg.ti4.backend.features.procedimento.ProcedimentoRepository
import pucmg.ti4.backend.features.consulta.ConsultaRepository
import pucmg.ti4.backend.features.auth.user.UserDao
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@Component
class NotificationScheduler(
    private val vacinaRepository: VacinaRepository,
    private val procedimentoRepository: ProcedimentoRepository,
    private val medicamentoRepository: MedicamentoRepository,
    private val consultaRepository: ConsultaRepository,
    private val notificationService: NotificationService,
    private val userDao: UserDao
) {

    private val fmt = DateTimeFormatter.ofPattern("dd/MM", Locale("pt", "BR"))

    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    fun verificarEventos() {
        val hoje = LocalDate.now()
        val amanha = hoje.plusDays(1)
        val tokens = userDao.findAllFcmTokens()

        if (tokens.isEmpty()) return

        verificarVacinas(hoje, amanha, tokens)
        verificarMedicamentos(hoje, amanha, tokens)
        verificarProcedimentos(hoje, amanha, tokens)
        verificarConsultas(hoje, amanha, tokens)
    }

    // ─── VACINAS ────────────────────────────────────────────────────────────────
    // Notifica na dataAplicacao e um dia antes
    private fun verificarVacinas(hoje: LocalDate, amanha: LocalDate, tokens: List<String>) {
        val vacinas = vacinaRepository.findByDataAplicacaoIn(listOf(hoje, amanha))

        vacinas.forEach { vacina ->
            val ehHoje = vacina.dataAplicacao == hoje
            val animais = vacina.animais.joinToString(", ") { it.nome ?: "Pet" }
            val local = vacina.localAplicacao?.let { " em $it" } ?: ""

            val (titulo, corpo) = if (ehHoje) {
                "💉 Vacina hoje!" to
                "$animais tem a vacina ${vacina.name}$local hoje (${vacina.dataAplicacao?.format(fmt)}). Não esqueça!"
            } else {
                "💉 Vacina amanhã!" to
                "Lembrete: $animais tem a vacina ${vacina.name}$local amanhã (${vacina.dataAplicacao?.format(fmt)}). Prepare-se!"
            }

            tokens.forEach { token -> notificationService.enviarPush(token, titulo, corpo) }
        }
    }

    // ─── MEDICAMENTOS ───────────────────────────────────────────────────────────
    // Notifica na dataInicial e um dia antes
    private fun verificarMedicamentos(hoje: LocalDate, amanha: LocalDate, tokens: List<String>) {
        val medicamentos = medicamentoRepository.findByDataInicialIn(listOf(hoje, amanha))

        medicamentos.forEach { med ->
            val ehHoje = med.dataInicial == hoje
            val animais = med.animais.joinToString(", ") { it.nome ?: "Pet" }
            val horario = med.horarioInicial.toString()

            val (titulo, corpo) = if (ehHoje) {
                "💊 Medicamento hoje!" to
                "$animais começa o tratamento com ${med.nome} hoje às $horario. Dose: ${med.dose}." +
                        (med.observacao?.let { " ($it)" } ?: "")
            } else {
                "💊 Medicamento amanhã!" to
                "Lembrete: $animais inicia ${med.nome} amanhã (${med.dataInicial.format(fmt)}) às $horario. Dose: ${med.dose}." +
                        (med.observacao?.let { " ($it)" } ?: "")
            }

            tokens.forEach { token -> notificationService.enviarPush(token, titulo, corpo) }
        }
    }

    // ─── PROCEDIMENTOS ──────────────────────────────────────────────────────────
    // Notifica na dataProcedimento e um dia antes
    private fun verificarProcedimentos(hoje: LocalDate, amanha: LocalDate, tokens: List<String>) {
        val procedimentos = procedimentoRepository.findByDataProcedimentoIn(listOf(hoje, amanha))

        procedimentos.forEach { proc ->
            val ehHoje = proc.dataProcedimento == hoje
            val nomeAnimal = proc.animal.nome ?: "Pet"
            val horario = proc.horario.toString()

            val (titulo, corpo) = if (ehHoje) {
                "🐾 Procedimento hoje!" to
                "$nomeAnimal tem ${proc.descricao} em ${proc.localProcedimento} hoje às $horario."
            } else {
                "🐾 Procedimento amanhã!" to
                "Lembrete: $nomeAnimal tem ${proc.descricao} em ${proc.localProcedimento} amanhã (${proc.dataProcedimento.format(fmt)}) às $horario."
            }

            tokens.forEach { token -> notificationService.enviarPush(token, titulo, corpo) }
        }
    }

    // ─── CONSULTAS ──────────────────────────────────────────────────────────────
    // Notifica na dataConsulta e um dia antes
    private fun verificarConsultas(hoje: LocalDate, amanha: LocalDate, tokens: List<String>) {
        val consultas = consultaRepository.findByDataConsultaIn(listOf(hoje, amanha))

        consultas.forEach { consulta ->
            val ehHoje = consulta.dataConsulta == hoje
            val nomeAnimal = consulta.animal.nome ?: "Pet"
            val horario = consulta.horarioConsulta.toString()

            val (titulo, corpo) = if (ehHoje) {
                "🩺 Consulta hoje!" to
                "$nomeAnimal tem consulta com Dr(a). ${consulta.nomeVeterinario} hoje às $horario. Responsável: ${consulta.nomeResponsavel}."
            } else {
                "🩺 Consulta amanhã!" to
                "Lembrete: $nomeAnimal tem consulta com Dr(a). ${consulta.nomeVeterinario} amanhã (${consulta.dataConsulta.format(fmt)}) às $horario."
            }

            tokens.forEach { token -> notificationService.enviarPush(token, titulo, corpo) }
        }
    }
}
