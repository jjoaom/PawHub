package pucmg.ti4.backend.features.dashboard

data class DashboardTotaisDTO(
    val animais: Long,
    val vacinas: Long,
    val medicamentos: Long,
    val procedimentos: Long,
    val consultas: Long
)

data class DashboardSerieMensalDTO(
    val mes: Int,
    val rotulo: String,
    val total: Long
)

data class DashboardGraficosDTO(
    val animais: List<DashboardSerieMensalDTO>,
    val vacinas: List<DashboardSerieMensalDTO>,
    val procedimentos: List<DashboardSerieMensalDTO>,
    val consultas: List<DashboardSerieMensalDTO>
)

data class DashboardResponseDTO(
    val totais: DashboardTotaisDTO,
    val graficos: DashboardGraficosDTO
)
