package pucmg.ti4.backend.features.dashboard

import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/dashboard")
class DashboardController(
    private val dashboardService: DashboardService
) {

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    fun resumo(): ResponseEntity<DashboardResponseDTO> =
        ResponseEntity.ok(dashboardService.buscarResumo())
}
