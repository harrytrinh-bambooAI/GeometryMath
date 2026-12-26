#!/bin/bash
# $1 = mock | real
cd /Users/harry/IdeaProjects/GeometryMathSupport/.claude/worktrees/geo-input-lego/app
source scripts/env.sh
T=/tmp/geo-anna-r4.u7fc7T
if [ "$1" = real ]; then export GEO_AI_PROVIDER=anthropic; else unset GEO_AI_PROVIDER GEO_AI_API_KEY; fi
GEO_DB_URL="jdbc:postgresql://127.0.0.1:$GEO_PG_PORT/geo_e2e?ApplicationName=geo-anna&connectTimeout=3&socketTimeout=30" GEO_REDIS_PREFIX=geoe2e: GEO_CONTENT_PACK_ON_START=false \
nohup java -jar server/target/geo-server-0.1.0-SNAPSHOT.jar --spring.profiles.active=dev "--spring.datasource.hikari.connection-init-sql=SET statement_timeout = 10000" --spring.datasource.hikari.connection-timeout=10000 --spring.data.redis.timeout=1000ms >$T/server-$1.log 2>&1 &
echo $! > $T/server.pid
for i in $(seq 1 120); do curl -fsS -o /dev/null http://127.0.0.1:8080/health 2>/dev/null && break; sleep 1; done
