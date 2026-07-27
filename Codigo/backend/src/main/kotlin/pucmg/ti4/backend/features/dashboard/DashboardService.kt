package pucmg.ti4.backend.features.dashboard

import org.springframework.stereotype.Service
import pucmg.ti4.backend.features.animal.AnimalRepository
import pucmg.ti4.backend.features.consulta.ConsultaRepository
import pucmg.ti4.backend.features.medicamento.MedicamentoRepository
import pucmg.ti4.backend.features.procedimento.ProcedimentoRepository
import pucmg.ti4.backend.features.vacina.VacinaRepository
import java.time.LocalDate

@Service
class DashboardService(
    private val animalRepository: AnimalRepository,
    private val vacinaRepository: VacinaRepository,
    private val medicamentoRepository: MedicamentoRepository,
    private val procedimentoRepository: ProcedimentoRepository,
    private val consultaRepository: ConsultaRepository
) {

    private val rotulosMeses = listOf("Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez")

    fun buscarResumo(): DashboardResponseDTO {
        val animais = animalRepository.findAll()
        val vacinas = vacinaRepository.findAll()
        val procedimentos = procedimentoRepository.findAll()
        val consultas = consultaRepository.findAll()

        return DashboardResponseDTO(
            totais = DashboardTotaisDTO(
                animais = animais.size.toLong(),
                vacinas = vacinas.size.toLong(),
                medicamentos = medicamentoRepository.count(),
                procedimentos = procedimentos.size.toLong(),
                consultas = consultas.size.toLong()
            ),
            graficos = DashboardGraficosDTO(
                animais = agruparPorMes(animais) { it.dataCadastro?.toLocalDate() },
                vacinas = agruparPorMes(vacinas) { it.dataProxima ?: it.dataAplicacao ?: it.dataInicial },
                procedimentos = agruparPorMes(procedimentos) { it.dataProcedimento },
                consultas = agruparPorMes(consultas) { it.dataConsulta }
            )
        )
    }

    private fun <T> agruparPorMes(
        registros: List<T>,
        selecionarData: (T) -> LocalDate?
    ): List<DashboardSerieMensalDTO> {
        val totaisPorMes = IntArray(12)

        registros.forEach { registro ->
            val data = selecionarData(registro) ?: return@forEach
            totaisPorMes[data.monthValue - 1] += 1
        }

        return rotulosMeses.mapIndexed { index, rotulo ->
            DashboardSerieMensalDTO(
                mes = index + 1,
                rotulo = rotulo,
                total = totaisPorMes[index].toLong()
            )
        }
    }
}
