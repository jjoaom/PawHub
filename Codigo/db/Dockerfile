# =========================
# Dockerfile — MySQL
# Apenas para desenvolvimento local
# =========================
FROM mysql:8.4

# Copiar configurações customizadas do MySQL
COPY my.cnf /etc/mysql/conf.d/my.cnf

# Permissões corretas para os scripts de init
RUN chmod 644 /etc/mysql/conf.d/my.cnf

# Container Healthcheck
HEALTHCHECK --interval=10s --timeout=5s --retries=5 --start-period=30s \
  CMD mysqladmin ping -h localhost -u root -p$MYSQL_ROOT_PASSWORD

EXPOSE 3306
