FROM alpine:3.21

RUN apk add --no-cache mysql-client bash

COPY backup.sh /usr/local/bin/backup.sh
RUN chmod +x /usr/local/bin/backup.sh

COPY crontab /var/spool/cron/crontabs/root

CMD ["crond", "-f", "-d", "8"]