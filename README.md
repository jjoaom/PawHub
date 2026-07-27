# PetCare
## Projeto TI 4 - Trabalho Interdisciplinar: Aplicações para Sustentabilidade

![Kotlin](https://img.shields.io/badge/Kotlin-B125EA?style=flat-square&logo=kotlin&logoColor=white)
![Springboot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=spring-boot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=flat-square&logo=springsecurity&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1.svg?style=flat-square&logo=MySQL&logoColor=white)

![React](https://img.shields.io/badge/React-61DAFB.svg?style=flat-square&logo=React&logoColor=black)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=flat-square&logo=typescript&logoColor=white)
![Ionic](https://img.shields.io/badge/Ionic-%233880FF.svg?style=flat-square&logo=Ionic&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat-square&logo=react-router&logoColor=white)
![Caddy](https://img.shields.io/badge/Caddy-1F88C0.svg?style=flat-square&logo=Caddy&logoColor=white)

![Docker](https://img.shields.io/badge/docker-2680c9?style=flat-square&logo=docker&logoColor=white)
![Trivy](https://img.shields.io/badge/Trivy-0c207a?style=flat-square&logo=trivy&logoColor=white)
![Zap](https://img.shields.io/badge/ZAP-00549E.svg?style=flat-square&logo=ZAP&logoColor=white)


# Sobre o projeto
O **PetCare** é um aplicativo móvel de prontuário digital voltado para ONGs de proteção animal. O sistema centraliza todas as informações de saúde, cuidados e histórico dos animais resgatados em uma única plataforma digital, substituindo o controle manual feito em papéis, planilhas e mensagens.

O projeto foi desenvolvido como solução para três problemas recorrentes em organizações de proteção animal:

- **Desorganização de informações:** dados dispersos dificultam o controle e o histórico dos animais.
- **Risco à saúde animal:** vacinas, medicamentos e procedimentos podem ser esquecidos sem um sistema de acompanhamento ativo.
- **Dificuldade de acesso:** voluntários e responsáveis precisam de acesso rápido e confiável ao histórico completo de cada animal.

O PetCare contribui para os **Objetivos de Desenvolvimento Sustentável (ODS)** ao digitalizar a gestão de ONGs, melhorando a eficiência no cuidado com animais resgatados e abandonados nas cidades.

# Funcionalidades
- 🐾 **Gestão dos animais** — Cadastro completo de cada animal com dados de identificação, espécie, raça, idade e responsável.
- 💉 **Controle de vacinas** — Registro e acompanhamento do calendário vacinal, com notificações automáticas de vencimento.
- 💊 **Controle de medicamentos** — Registro de medicamentos em uso, dosagem e periodicidade, com alertas para administração.
- 🔪 **Registro de procedimentos** — Histórico de cirurgias, exames e intervenções médicas realizadas.
- ⭐ **Registro de cuidados especiais** — Anotações sobre necessidades específicas, alergias, dietas e demais cuidados individualizados.
- 👤 **Gestão de usuário** — Cadastro de usuários com controle de acesso personalizado (RBAC).

# Stack
As seguintes ferramentas, *frameworks* e bibliotecas foram utilizadas na construção deste projeto:

### 🖥️ Back-end

| Tecnologia | Descrição |
| :--- | :--- |
| **Kotlin** | Linguagem de programação principal. |
| **Spring Boot** | *Framework* para desenvolvimento rápido e robusto de aplicações *backend*. |
| **Spring Security** | Utilizado para garantir a segurança e autenticação da API. |
| **Docker** | Usado para containerização do *backend* e do banco de dados, facilitando a execução em diferentes ambientes. |

### 💻 Front-end

| Tecnologia | Descrição |
| :--- | :--- |
| **TypeScript** | Linguagem de Programação Principal. |
| **React Ionic** | Framework de UI voltado para Design de Aplicações Móveis. |
| **Caddy** | Servidor Web Escrito em Go com foco em configuração simples TLS/SSL |
| **Docker** | Usado para containerização do *frontend* e do Servidor Web *Caddy*, facilitando a execução em diferentes ambientes e implantação Web. |

### ⚙️ Infraestrutura & DevOps

*   **Docker Compose:** Utilizado para orquestrar a execução local e em produção do *backend*, *frontend* e do banco de dados.
*   **JWT Secret Rotation:** Rotação automática de segredos JWT com suporte a multi-key para garantir segurança sem afetar usabilidade da aplicação.
*   **Backup Mysql:** Rotina automática implementada via container *Docker* para armazenamento mensal de backup do banco de dados(1 backup diário, 7 backups semanais, 30 backups totais) com limpeza automática de backups antigos.

### 🔒 Segurança(DevSecOps)

* **Trivy:** Scanner de vulnerabilidades em imagens Docker.
* **Owasp Zap:** Teste dinâmico de segurança de aplicações (DAST)
* **Nuclei:** Teste dinâmico de segurança de aplicações baseado em templates (DAST).
* **Checkov:** Teste de segurança para Infrastructure-as-Code(IaC) - Docker Compose.
* **Semgrep:** Teste de segurança estático de qualidade e segurança de código (SAST).
* **Gitleaks:** Detector de vazamento de segredos e credenciais no repositório.

O relatório completo de AST (Application Security Testing) está [disponível aqui](/SECURITY.md).

# Integrantes
 * Gabriel dos Santos Silva Coelho 
 * Luiz Gustavo Fagundes Teixeira 
 * João Marcos de Aquino Gonçalves
 * João Victor dos Santos Nogueira
 * Rayssa Pierre da Silva Ramiro 

# Professores responsáveis
 * Leonardo Vilela Cardoso 
 * Filipe Torio Lopes Ruas Nhimi 

# Licença
CC-BY-4.0
