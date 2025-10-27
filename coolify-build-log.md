2025-Oct-27 16:57:55.922699
Starting deployment of enki-somer/renter:main to localhost.
2025-Oct-27 16:57:56.786944
Preparing container with helper image: ghcr.io/coollabsio/coolify-helper:1.0.11.
2025-Oct-27 16:57:57.254102
[CMD]: docker stop --time=30 usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:57:57.254102
Error response from daemon: No such container: usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:57:57.707799
[CMD]: docker rm -f usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:57:57.707799
Error response from daemon: No such container: usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:57:58.251298
[CMD]: docker run -d --network coolify --name usscwcooo40s8w48swk8k4sc  --rm -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/coollabsio/coolify-helper:1.0.11
2025-Oct-27 16:57:58.251298
c346421347db7c0b9f49317c9fac3727e0cf9430ed5c9f770d85e9d82a58f37f
2025-Oct-27 16:58:00.976024
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'GIT_SSH_COMMAND="ssh -o ConnectTimeout=30 -p 22 -o Port=22 -o LogLevel=ERROR -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git ls-remote https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git refs/heads/main'
2025-Oct-27 16:58:00.976024
d472474d82504e625e7cf8ec1fbee949e316edfa	refs/heads/main
2025-Oct-27 16:58:01.254875
----------------------------------------
2025-Oct-27 16:58:01.266234
Importing enki-somer/renter:main (commit sha HEAD) to /artifacts/usscwcooo40s8w48swk8k4sc.
2025-Oct-27 16:58:01.808099
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'git clone --depth=1 --recurse-submodules --shallow-submodules -b 'main' 'https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git' '/artifacts/usscwcooo40s8w48swk8k4sc' && cd /artifacts/usscwcooo40s8w48swk8k4sc && if [ -f .gitmodules ]; then git submodule sync && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git submodule update --init --recursive --depth=1; fi && cd /artifacts/usscwcooo40s8w48swk8k4sc && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git lfs pull'
2025-Oct-27 16:58:01.808099
Cloning into '/artifacts/usscwcooo40s8w48swk8k4sc'...
2025-Oct-27 16:58:04.254663
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'cd /artifacts/usscwcooo40s8w48swk8k4sc && git log -1 d472474d82504e625e7cf8ec1fbee949e316edfa --pretty=%B'
2025-Oct-27 16:58:04.254663
Fix Dockerfile to use npm workspaces properly - single npm ci at root
2025-Oct-27 16:58:04.703391
Image not found (gk44cooo4skc0sogwsoog0c8:d472474d82504e625e7cf8ec1fbee949e316edfa). Building new image.
2025-Oct-27 16:58:07.709272
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'cat /artifacts/usscwcooo40s8w48swk8k4sc/Dockerfile'
2025-Oct-27 16:58:07.709272
FROM node:22-slim
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Set working directory
2025-Oct-27 16:58:07.709272
WORKDIR /app
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Install dependencies needed for native modules
2025-Oct-27 16:58:07.709272
RUN apt-get update && apt-get install -y \
2025-Oct-27 16:58:07.709272
python3 \
2025-Oct-27 16:58:07.709272
make \
2025-Oct-27 16:58:07.709272
g++ \
2025-Oct-27 16:58:07.709272
&& rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Copy all package files (including workspaces)
2025-Oct-27 16:58:07.709272
COPY package*.json ./
2025-Oct-27 16:58:07.709272
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:58:07.709272
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Install all dependencies (workspaces will be hoisted to root node_modules)
2025-Oct-27 16:58:07.709272
RUN npm ci
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Copy application code
2025-Oct-27 16:58:07.709272
COPY . .
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Build the application
2025-Oct-27 16:58:07.709272
ARG NODE_ENV=production
2025-Oct-27 16:58:07.709272
ENV NODE_ENV=$NODE_ENV
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
2025-Oct-27 16:58:07.709272
ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
RUN npm run build
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Expose port (adjust based on your needs)
2025-Oct-27 16:58:07.709272
EXPOSE 3000 5000
2025-Oct-27 16:58:07.709272
2025-Oct-27 16:58:07.709272
# Start command (will be overridden by Coolify)
2025-Oct-27 16:58:07.709272
CMD ["echo", "Configure start command in Coolify"]
2025-Oct-27 16:58:08.319344
----------------------------------------
2025-Oct-27 16:58:08.334975
⚠️ Build-time environment variable warning: NODE_ENV=production
2025-Oct-27 16:58:08.347286
Affects: Node.js/npm/yarn/bun/pnpm
2025-Oct-27 16:58:08.357956
Issue: Skips devDependencies installation which are often required for building (webpack, typescript, etc.)
2025-Oct-27 16:58:08.368320
Recommendation: Uncheck "Available at Buildtime" or use "development" during build
2025-Oct-27 16:58:08.377956
2025-Oct-27 16:58:08.387996
💡 Tips to resolve build issues:
2025-Oct-27 16:58:08.398282
1. Set these variables as "Runtime only" in the environment variables settings
2025-Oct-27 16:58:08.415561
2. Use different values for build-time (e.g., NODE_ENV=development for build)
2025-Oct-27 16:58:08.427328
3. Consider using multi-stage Docker builds to separate build and runtime environments
2025-Oct-27 16:58:08.925147
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'cat /artifacts/usscwcooo40s8w48swk8k4sc/Dockerfile'
2025-Oct-27 16:58:08.925147
FROM node:22-slim
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Set working directory
2025-Oct-27 16:58:08.925147
WORKDIR /app
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Install dependencies needed for native modules
2025-Oct-27 16:58:08.925147
RUN apt-get update && apt-get install -y \
2025-Oct-27 16:58:08.925147
python3 \
2025-Oct-27 16:58:08.925147
make \
2025-Oct-27 16:58:08.925147
g++ \
2025-Oct-27 16:58:08.925147
&& rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Copy all package files (including workspaces)
2025-Oct-27 16:58:08.925147
COPY package*.json ./
2025-Oct-27 16:58:08.925147
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:58:08.925147
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Install all dependencies (workspaces will be hoisted to root node_modules)
2025-Oct-27 16:58:08.925147
RUN npm ci
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Copy application code
2025-Oct-27 16:58:08.925147
COPY . .
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Build the application
2025-Oct-27 16:58:08.925147
ARG NODE_ENV=production
2025-Oct-27 16:58:08.925147
ENV NODE_ENV=$NODE_ENV
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
2025-Oct-27 16:58:08.925147
ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
RUN npm run build
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Expose port (adjust based on your needs)
2025-Oct-27 16:58:08.925147
EXPOSE 3000 5000
2025-Oct-27 16:58:08.925147
2025-Oct-27 16:58:08.925147
# Start command (will be overridden by Coolify)
2025-Oct-27 16:58:08.925147
CMD ["echo", "Configure start command in Coolify"]
2025-Oct-27 16:58:09.608248
----------------------------------------
2025-Oct-27 16:58:09.618279
Building docker image started.
2025-Oct-27 16:58:09.627989
To check the current progress, click on Show Debug Logs.
2025-Oct-27 16:58:11.237740
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'cat /artifacts/build.sh'
2025-Oct-27 16:58:11.237740
docker build  --add-host coolify:10.0.1.5 --add-host coolify-db:10.0.1.2 --add-host coolify-realtime:10.0.1.3 --add-host coolify-redis:10.0.1.4 --network host -f /artifacts/usscwcooo40s8w48swk8k4sc/Dockerfile --build-arg SOURCE_COMMIT='d472474d82504e625e7cf8ec1fbee949e316edfa' --build-arg DATABASE_URL='postgresql://salah:enki@localhost:5432/renterdb' --build-arg DB_HOST='localhost' --build-arg DB_NAME='renterdb' --build-arg DB_PASSWORD='enki' --build-arg DB_PORT='5432' --build-arg DB_USER='salah' --build-arg FRONTEND_URL='http://localhost:3000' --build-arg JWT_EXPIRES_IN='7d' --build-arg JWT_SECRET='your-super-secret-jwt-key-here' --build-arg NODE_ENV='production' --build-arg PORT='5000' --build-arg RATE_LIMIT_MAX_REQUESTS='100' --build-arg RATE_LIMIT_WINDOW_MS='900000' --build-arg WHATSAPP_API_TOKEN='' --build-arg WHATSAPP_PHONE_NUMBER_ID='' --build-arg COOLIFY_URL='http://gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg COOLIFY_FQDN='gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg COOLIFY_BRANCH='main' --build-arg COOLIFY_RESOURCE_UUID='gk44cooo4skc0sogwsoog0c8' --build-arg COOLIFY_CONTAINER_NAME='gk44cooo4skc0sogwsoog0c8-165754093690' --build-arg COOLIFY_BUILD_SECRETS_HASH=ab1d4560648612b300f12da70f7f3ad11032b4afe45410033e044a9a4f354e00 --build-arg 'COOLIFY_URL=http://gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg 'COOLIFY_FQDN=gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg 'COOLIFY_BRANCH=main' --build-arg 'COOLIFY_RESOURCE_UUID=gk44cooo4skc0sogwsoog0c8' --build-arg 'COOLIFY_CONTAINER_NAME=gk44cooo4skc0sogwsoog0c8-165754093690' --progress plain -t gk44cooo4skc0sogwsoog0c8:d472474d82504e625e7cf8ec1fbee949e316edfa /artifacts/usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:58:12.181784
[CMD]: docker exec usscwcooo40s8w48swk8k4sc bash -c 'bash /artifacts/build.sh'
2025-Oct-27 16:58:12.181784
#0 building with "default" instance using docker driver
2025-Oct-27 16:58:12.181784
2025-Oct-27 16:58:12.181784
#1 [internal] load build definition from Dockerfile
2025-Oct-27 16:58:12.181784
#1 transferring dockerfile: 1.78kB done
2025-Oct-27 16:58:12.181784
#1 DONE 0.0s
2025-Oct-27 16:58:12.181784
2025-Oct-27 16:58:12.181784
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Oct-27 16:58:13.037602
#2 DONE 1.0s
2025-Oct-27 16:58:13.140827
#3 [internal] load .dockerignore
2025-Oct-27 16:58:13.140827
#3 transferring context: 163B done
2025-Oct-27 16:58:13.140827
#3 DONE 0.0s
2025-Oct-27 16:58:13.140827
2025-Oct-27 16:58:13.140827
#4 [1/9] FROM docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b
2025-Oct-27 16:58:13.140827
#4 DONE 0.0s
2025-Oct-27 16:58:13.140827
2025-Oct-27 16:58:13.140827
#5 [2/9] WORKDIR /app
2025-Oct-27 16:58:13.140827
#5 CACHED
2025-Oct-27 16:58:13.140827
2025-Oct-27 16:58:13.140827
#6 [internal] load build context
2025-Oct-27 16:58:13.140827
#6 transferring context: 2.18MB 0.1s done
2025-Oct-27 16:58:13.298368
#6 DONE 0.1s
2025-Oct-27 16:58:13.298368
2025-Oct-27 16:58:13.298368
#7 [3/9] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:58:18.516789
#7 5.452 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Oct-27 16:58:18.665800
#7 5.475 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Oct-27 16:58:18.665800
#7 5.484 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Oct-27 16:58:18.665800
#7 5.602 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Oct-27 16:58:18.858027
#7 5.699 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Oct-27 16:58:18.858027
#7 5.794 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [283 kB]
2025-Oct-27 16:58:20.374085
#7 7.310 Fetched 9336 kB in 7s (1301 kB/s)
2025-Oct-27 16:58:20.374085
#7 7.310 Reading package lists...
2025-Oct-27 16:58:21.166275
2025-Oct-27 16:58:21.352769
#7 8.137 Reading package lists...
2025-Oct-27 16:58:22.002404
2025-Oct-27 16:58:22.182497
#7 8.968 Building dependency tree...
2025-Oct-27 16:58:22.276735
#7 9.212 Reading state information...
2025-Oct-27 16:58:22.565221
#7 9.501 The following additional packages will be installed:
2025-Oct-27 16:58:22.721797
#7 9.501   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:58:22.721797
#7 9.502   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Oct-27 16:58:22.721797
#7 9.502   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Oct-27 16:58:22.721797
#7 9.502   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Oct-27 16:58:22.721797
#7 9.502   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Oct-27 16:58:22.721797
#7 9.502   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Oct-27 16:58:22.721797
#7 9.502   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Oct-27 16:58:22.721797
#7 9.502   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Oct-27 16:58:22.721797
#7 9.502   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Oct-27 16:58:22.721797
#7 9.502   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Oct-27 16:58:22.721797
#7 9.504   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Oct-27 16:58:22.721797
#7 9.504   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Oct-27 16:58:22.721797
#7 9.504   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Oct-27 16:58:22.721797
#7 9.504   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Oct-27 16:58:22.721797
#7 9.504   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Oct-27 16:58:22.721797
#7 9.504   rpcsvc-proto
2025-Oct-27 16:58:22.721797
#7 9.506 Suggested packages:
2025-Oct-27 16:58:22.721797
#7 9.506   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Oct-27 16:58:22.721797
#7 9.506   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Oct-27 16:58:22.721797
#7 9.506   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Oct-27 16:58:22.721797
#7 9.506   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Oct-27 16:58:22.721797
#7 9.506   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Oct-27 16:58:23.279795
#7 10.22 The following NEW packages will be installed:
2025-Oct-27 16:58:23.279795
#7 10.22   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:58:23.433771
#7 10.22   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Oct-27 16:58:23.433771
#7 10.22   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Oct-27 16:58:23.433771
#7 10.22   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Oct-27 16:58:23.433771
#7 10.22   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Oct-27 16:58:23.433771
#7 10.22   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Oct-27 16:58:23.433771
#7 10.22   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Oct-27 16:58:23.433771
#7 10.22   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Oct-27 16:58:23.433771
#7 10.22   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Oct-27 16:58:23.433771
#7 10.22   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Oct-27 16:58:23.433771
#7 10.22   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Oct-27 16:58:23.433771
#7 10.22   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Oct-27 16:58:23.433771
#7 10.22   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Oct-27 16:58:23.433771
#7 10.22   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Oct-27 16:58:23.433771
#7 10.22   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Oct-27 16:58:23.433771
#7 10.22   python3.11-minimal readline-common rpcsvc-proto
2025-Oct-27 16:58:29.466664
#7 16.40 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Oct-27 16:58:29.466664
#7 16.40 Need to get 91.3 MB of archives.
2025-Oct-27 16:58:29.466664
#7 16.40 After this operation, 354 MB of additional disk space will be used.
2025-Oct-27 16:58:29.466664
#7 16.40 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Oct-27 16:58:29.578950
#7 16.44 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Oct-27 16:58:29.578950
#7 16.45 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Oct-27 16:58:29.584682
#7 16.45 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Oct-27 16:58:29.584682
#7 16.47 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:58:29.584682
#7 16.47 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Oct-27 16:58:29.584682
#7 16.47 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Oct-27 16:58:29.584682
#7 16.47 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Oct-27 16:58:29.584682
#7 16.47 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Oct-27 16:58:29.584682
#7 16.48 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Oct-27 16:58:29.584682
#7 16.50 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Oct-27 16:58:29.584682
#7 16.51 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Oct-27 16:58:29.682510
#7 16.52 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Oct-27 16:58:29.682510
#7 16.52 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:58:29.682510
#7 16.52 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Oct-27 16:58:29.682510
#7 16.53 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Oct-27 16:58:29.682510
#7 16.54 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Oct-27 16:58:29.682510
#7 16.54 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Oct-27 16:58:29.682510
#7 16.55 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Oct-27 16:58:29.682510
#7 16.58 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Oct-27 16:58:29.682510
#7 16.58 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Oct-27 16:58:29.682510
#7 16.59 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Oct-27 16:58:29.682510
#7 16.59 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Oct-27 16:58:29.682510
#7 16.60 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Oct-27 16:58:29.682510
#7 16.60 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Oct-27 16:58:29.682510
#7 16.62 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Oct-27 16:58:29.790811
#7 16.62 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Oct-27 16:58:29.790811
#7 16.63 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Oct-27 16:58:29.790811
#7 16.63 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Oct-27 16:58:29.790811
#7 16.63 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Oct-27 16:58:29.790811
#7 16.73 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Oct-27 16:58:30.037507
#7 16.73 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Oct-27 16:58:30.037507
#7 16.74 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Oct-27 16:58:30.037507
#7 16.74 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Oct-27 16:58:30.037507
#7 16.74 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Oct-27 16:58:30.037507
#7 16.74 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Oct-27 16:58:30.037507
#7 16.74 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Oct-27 16:58:30.037507
#7 16.74 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Oct-27 16:58:30.037507
#7 16.76 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Oct-27 16:58:30.037507
#7 16.77 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Oct-27 16:58:30.037507
#7 16.79 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Oct-27 16:58:30.037507
#7 16.80 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Oct-27 16:58:30.037507
#7 16.80 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Oct-27 16:58:30.037507
#7 16.82 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Oct-27 16:58:30.068953
#7 17.01 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Oct-27 16:58:30.228948
#7 17.01 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Oct-27 16:58:30.235618
#7 17.01 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.153-1 [2192 kB]
2025-Oct-27 16:58:30.235618
#7 17.02 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Oct-27 16:58:30.235618
#7 17.02 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Oct-27 16:58:30.235618
#7 17.03 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Oct-27 16:58:30.235618
#7 17.03 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Oct-27 16:58:30.235618
#7 17.03 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Oct-27 16:58:30.235618
#7 17.05 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Oct-27 16:58:30.235618
#7 17.07 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Oct-27 16:58:30.235618
#7 17.17 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Oct-27 16:58:30.331270
#7 17.17 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Oct-27 16:58:30.331270
#7 17.17 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Oct-27 16:58:30.331270
#7 17.20 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Oct-27 16:58:30.331270
#7 17.20 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Oct-27 16:58:30.331270
#7 17.21 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Oct-27 16:58:30.331270
#7 17.22 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Oct-27 16:58:30.331270
#7 17.24 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Oct-27 16:58:30.331270
#7 17.24 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Oct-27 16:58:30.331270
#7 17.25 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Oct-27 16:58:30.331270
#7 17.25 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Oct-27 16:58:30.331270
#7 17.25 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Oct-27 16:58:30.331270
#7 17.25 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Oct-27 16:58:30.331270
#7 17.25 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Oct-27 16:58:30.331270
#7 17.26 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Oct-27 16:58:30.331270
#7 17.27 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Oct-27 16:58:30.331270
#7 17.27 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Oct-27 16:58:30.531127
#7 17.27 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Oct-27 16:58:30.531127
#7 17.28 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Oct-27 16:58:30.531127
#7 17.28 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Oct-27 16:58:30.531127
#7 17.28 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Oct-27 16:58:30.531127
#7 17.28 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Oct-27 16:58:30.531127
#7 17.29 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Oct-27 16:58:30.531127
#7 17.29 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Oct-27 16:58:30.531127
#7 17.29 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Oct-27 16:58:30.531127
#7 17.29 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Oct-27 16:58:30.531127
#7 17.29 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Oct-27 16:58:30.531127
#7 17.30 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Oct-27 16:58:30.531127
#7 17.30 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Oct-27 16:58:30.531127
#7 17.31 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Oct-27 16:58:30.531127
#7 17.31 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Oct-27 16:58:30.531127
#7 17.31 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Oct-27 16:58:30.531127
#7 17.31 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Oct-27 16:58:30.531127
#7 17.31 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Oct-27 16:58:30.531127
#7 17.32 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Oct-27 16:58:30.586124
#7 17.52 debconf: delaying package configuration, since apt-utils is not installed
2025-Oct-27 16:58:30.687664
#7 17.58 Fetched 91.3 MB in 7s (12.9 MB/s)
2025-Oct-27 16:58:30.687664
#7 17.61 Selecting previously unselected package libssl3:amd64.
2025-Oct-27 16:58:30.687664
#7 17.61 (Reading database ... 
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database ... 55%
(Reading database ... 60%
(Reading database ... 65%
(Reading database ... 70%
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6095 files and directories currently installed.)
2025-Oct-27 16:58:30.848323
#7 17.63 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:58:30.848323
#7 17.63 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:58:30.937637
#7 17.87 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Oct-27 16:58:31.069637
#7 17.88 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:58:31.069637
#7 17.88 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:31.069637
#7 18.01 Selecting previously unselected package libexpat1:amd64.
2025-Oct-27 16:58:31.279620
#7 18.01 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:58:31.279620
#7 18.01 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:58:31.279620
#7 18.06 Selecting previously unselected package python3.11-minimal.
2025-Oct-27 16:58:31.279620
#7 18.06 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:58:31.279620
#7 18.06 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:31.436147
#7 18.37 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:58:31.613551
#7 18.38 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:31.613551
#7 18.39 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:58:31.613551
#7 18.40 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:32.452762
#7 19.39 Selecting previously unselected package python3-minimal.
2025-Oct-27 16:58:32.452762
#7 19.39 (Reading database ...
2025-Oct-27 16:58:32.587672
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database ... 55%
(Reading database ... 60%
(Reading database ... 65%
(Reading database ... 70%
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6423 files and directories currently installed.)
2025-Oct-27 16:58:32.587672
#7 19.40 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:58:32.587672
#7 19.40 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:58:32.587672
#7 19.44 Selecting previously unselected package media-types.
2025-Oct-27 16:58:32.587672
#7 19.44 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Oct-27 16:58:32.587672
#7 19.44 Unpacking media-types (10.0.0) ...
2025-Oct-27 16:58:32.587672
#7 19.47 Selecting previously unselected package libncursesw6:amd64.
2025-Oct-27 16:58:32.587672
#7 19.48 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Oct-27 16:58:32.587672
#7 19.48 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:58:32.587672
#7 19.52 Selecting previously unselected package libkrb5support0:amd64.
2025-Oct-27 16:58:32.714228
#7 19.53 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:58:32.714228
#7 19.53 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:32.714228
#7 19.57 Selecting previously unselected package libk5crypto3:amd64.
2025-Oct-27 16:58:32.714228
#7 19.58 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:58:32.714228
#7 19.58 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:32.714228
#7 19.62 Selecting previously unselected package libkeyutils1:amd64.
2025-Oct-27 16:58:32.714228
#7 19.62 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Oct-27 16:58:32.714228
#7 19.62 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:58:32.714228
#7 19.65 Selecting previously unselected package libkrb5-3:amd64.
2025-Oct-27 16:58:32.844432
#7 19.65 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:58:32.849503
#7 19.65 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:32.849503
#7 19.73 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Oct-27 16:58:32.849503
#7 19.73 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:58:32.849503
#7 19.73 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:32.849503
#7 19.78 Selecting previously unselected package libtirpc-common.
2025-Oct-27 16:58:32.946261
#7 19.78 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Oct-27 16:58:32.946261
#7 19.79 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:58:32.946261
#7 19.82 Selecting previously unselected package libtirpc3:amd64.
2025-Oct-27 16:58:32.946261
#7 19.82 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:58:32.946261
#7 19.83 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:58:32.946261
#7 19.88 Selecting previously unselected package libnsl2:amd64.
2025-Oct-27 16:58:33.094060
#7 19.89 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Oct-27 16:58:33.094060
#7 19.89 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:58:33.094060
#7 19.93 Selecting previously unselected package readline-common.
2025-Oct-27 16:58:33.094060
#7 19.93 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Oct-27 16:58:33.094060
#7 19.94 Unpacking readline-common (8.2-1.3) ...
2025-Oct-27 16:58:33.094060
#7 19.97 Selecting previously unselected package libreadline8:amd64.
2025-Oct-27 16:58:33.094060
#7 19.98 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Oct-27 16:58:33.094060
#7 19.98 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:58:33.094060
#7 20.03 Selecting previously unselected package libsqlite3-0:amd64.
2025-Oct-27 16:58:33.198175
#7 20.03 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Oct-27 16:58:33.198175
#7 20.03 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:58:33.198175
#7 20.13 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Oct-27 16:58:33.353687
#7 20.14 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:58:33.353687
#7 20.14 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:33.441395
#7 20.38 Selecting previously unselected package python3.11.
2025-Oct-27 16:58:33.685487
#7 20.38 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:58:33.685487
#7 20.38 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:33.685487
#7 20.43 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Oct-27 16:58:33.685487
#7 20.44 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:58:33.685487
#7 20.44 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:58:33.685487
#7 20.47 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:58:33.750474
#7 20.69 Selecting previously unselected package python3.
2025-Oct-27 16:58:33.750474
#7 20.69 (Reading database ...
2025-Oct-27 16:58:33.957305
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database ... 55%
(Reading database ... 60%
(Reading database ... 65%
(Reading database ... 70%
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6931 files and directories currently installed.)
2025-Oct-27 16:58:33.957305
#7 20.70 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:58:33.957305
#7 20.70 Unpacking python3 (3.11.2-1+b1) ...
2025-Oct-27 16:58:33.957305
#7 20.74 Selecting previously unselected package openssl.
2025-Oct-27 16:58:33.957305
#7 20.74 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:58:33.957305
#7 20.74 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:58:33.980400
#7 20.92 Selecting previously unselected package ca-certificates.
2025-Oct-27 16:58:34.087951
#7 20.92 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Oct-27 16:58:34.087951
#7 20.92 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:58:34.087951
#7 20.98 Selecting previously unselected package krb5-locales.
2025-Oct-27 16:58:34.087951
#7 20.99 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Oct-27 16:58:34.087951
#7 20.99 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:34.087951
#7 21.02 Selecting previously unselected package manpages.
2025-Oct-27 16:58:34.223646
#7 21.03 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Oct-27 16:58:34.223646
#7 21.03 Unpacking manpages (6.03-2) ...
2025-Oct-27 16:58:34.223646
#7 21.16 Selecting previously unselected package binutils-common:amd64.
2025-Oct-27 16:58:34.380594
#7 21.16 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Oct-27 16:58:34.380594
#7 21.16 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:58:34.518290
#7 21.45 Selecting previously unselected package libbinutils:amd64.
2025-Oct-27 16:58:34.618083
#7 21.46 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Oct-27 16:58:34.618083
#7 21.46 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:58:34.618083
#7 21.55 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Oct-27 16:58:34.618083
#7 21.55 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Oct-27 16:58:34.731815
#7 21.56 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:58:34.731815
#7 21.61 Selecting previously unselected package libctf0:amd64.
2025-Oct-27 16:58:34.731815
#7 21.62 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Oct-27 16:58:34.731815
#7 21.62 Unpacking libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:58:34.731815
#7 21.67 Selecting previously unselected package libgprofng0:amd64.
2025-Oct-27 16:58:34.872340
#7 21.67 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Oct-27 16:58:34.872340
#7 21.68 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:58:34.872340
#7 21.81 Selecting previously unselected package libjansson4:amd64.
2025-Oct-27 16:58:35.063758
#7 21.81 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Oct-27 16:58:35.063758
#7 21.81 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:58:35.063758
#7 21.84 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Oct-27 16:58:35.063758
#7 21.85 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Oct-27 16:58:35.063758
#7 21.85 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:58:35.218954
#7 22.16 Selecting previously unselected package binutils.
2025-Oct-27 16:58:35.360721
#7 22.16 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Oct-27 16:58:35.360721
#7 22.16 Unpacking binutils (2.40-2) ...
2025-Oct-27 16:58:35.360721
#7 22.20 Selecting previously unselected package libisl23:amd64.
2025-Oct-27 16:58:35.360721
#7 22.20 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Oct-27 16:58:35.360721
#7 22.20 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:58:35.360721
#7 22.30 Selecting previously unselected package libmpfr6:amd64.
2025-Oct-27 16:58:35.474442
#7 22.30 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Oct-27 16:58:35.474442
#7 22.30 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:58:35.474442
#7 22.37 Selecting previously unselected package libmpc3:amd64.
2025-Oct-27 16:58:35.474442
#7 22.38 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Oct-27 16:58:35.474442
#7 22.38 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:58:35.474442
#7 22.41 Selecting previously unselected package cpp-12.
2025-Oct-27 16:58:35.629067
#7 22.41 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:35.629067
#7 22.41 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:36.332073
#7 23.27 Selecting previously unselected package cpp.
2025-Oct-27 16:58:36.533403
#7 23.27 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:58:36.533403
#7 23.28 Unpacking cpp (4:12.2.0-3) ...
2025-Oct-27 16:58:36.533403
#7 23.31 Selecting previously unselected package fonts-dejavu-core.
2025-Oct-27 16:58:36.533403
#7 23.32 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Oct-27 16:58:36.533403
#7 23.32 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:58:36.544724
#7 23.48 Selecting previously unselected package fontconfig-config.
2025-Oct-27 16:58:36.699156
#7 23.48 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Oct-27 16:58:36.732503
#7 23.67 Unpacking fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:58:36.834185
#7 23.73 Selecting previously unselected package libcc1-0:amd64.
2025-Oct-27 16:58:36.834185
#7 23.73 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:36.834185
#7 23.74 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:36.834185
#7 23.77 Selecting previously unselected package libgomp1:amd64.
2025-Oct-27 16:58:36.834185
#7 23.77 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:36.834185
#7 23.77 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:36.965354
#7 23.81 Selecting previously unselected package libitm1:amd64.
2025-Oct-27 16:58:36.965354
#7 23.81 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:36.972825
#7 23.81 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:36.972825
#7 23.85 Selecting previously unselected package libatomic1:amd64.
2025-Oct-27 16:58:36.972825
#7 23.86 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:36.972825
#7 23.86 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:36.972825
#7 23.90 Selecting previously unselected package libasan8:amd64.
2025-Oct-27 16:58:37.124144
#7 23.91 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:37.124144
#7 23.91 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:37.236660
#7 24.17 Selecting previously unselected package liblsan0:amd64.
2025-Oct-27 16:58:37.391816
#7 24.17 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:37.391816
#7 24.18 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:37.402859
#7 24.34 Selecting previously unselected package libtsan2:amd64.
2025-Oct-27 16:58:37.559142
#7 24.34 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:37.559142
#7 24.34 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:37.685168
#7 24.62 Selecting previously unselected package libubsan1:amd64.
2025-Oct-27 16:58:37.810806
#7 24.62 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:37.810806
#7 24.63 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:37.810806
#7 24.75 Selecting previously unselected package libquadmath0:amd64.
2025-Oct-27 16:58:38.012706
#7 24.75 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:38.012706
#7 24.75 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:38.012706
#7 24.79 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Oct-27 16:58:38.012706
#7 24.80 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:38.012706
#7 24.80 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:38.114787
#7 25.05 Selecting previously unselected package gcc-12.
2025-Oct-27 16:58:38.270370
#7 25.05 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:38.270370
#7 25.06 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:39.332948
#7 26.27 Selecting previously unselected package gcc.
2025-Oct-27 16:58:39.574760
#7 26.27 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:58:39.574760
#7 26.27 Unpacking gcc (4:12.2.0-3) ...
2025-Oct-27 16:58:39.574760
#7 26.31 Selecting previously unselected package libc-dev-bin.
2025-Oct-27 16:58:39.574760
#7 26.31 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:58:39.574760
#7 26.31 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:58:39.574760
#7 26.35 Selecting previously unselected package linux-libc-dev:amd64.
2025-Oct-27 16:58:39.574760
#7 26.36 Preparing to unpack .../33-linux-libc-dev_6.1.153-1_amd64.deb ...
2025-Oct-27 16:58:39.574760
#7 26.36 Unpacking linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:58:39.641354
#7 26.58 Selecting previously unselected package libcrypt-dev:amd64.
2025-Oct-27 16:58:39.752938
#7 26.58 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Oct-27 16:58:39.752938
#7 26.59 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:58:39.752938
#7 26.64 Selecting previously unselected package libtirpc-dev:amd64.
2025-Oct-27 16:58:39.752938
#7 26.64 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:58:39.752938
#7 26.64 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:58:39.752938
#7 26.69 Selecting previously unselected package libnsl-dev:amd64.
2025-Oct-27 16:58:39.990748
#7 26.69 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Oct-27 16:58:39.990748
#7 26.69 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:58:39.990748
#7 26.73 Selecting previously unselected package rpcsvc-proto.
2025-Oct-27 16:58:39.990748
#7 26.73 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Oct-27 16:58:39.990748
#7 26.73 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:58:39.990748
#7 26.77 Selecting previously unselected package libc6-dev:amd64.
2025-Oct-27 16:58:39.990748
#7 26.77 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:58:39.990748
#7 26.78 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:58:40.073311
#7 27.01 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Oct-27 16:58:40.229678
#7 27.01 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:40.229678
#7 27.02 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:40.341240
#7 27.28 Selecting previously unselected package g++-12.
2025-Oct-27 16:58:40.497827
#7 27.28 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:58:40.497827
#7 27.28 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:41.294405
#7 28.23 Selecting previously unselected package g++.
2025-Oct-27 16:58:41.424746
#7 28.23 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:58:41.424746
#7 28.24 Unpacking g++ (4:12.2.0-3) ...
2025-Oct-27 16:58:41.424746
#7 28.26 Selecting previously unselected package libabsl20220623:amd64.
2025-Oct-27 16:58:41.424746
#7 28.27 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Oct-27 16:58:41.424746
#7 28.27 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:58:41.424746
#7 28.36 Selecting previously unselected package libaom3:amd64.
2025-Oct-27 16:58:41.581868
#7 28.36 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:58:41.581868
#7 28.37 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:58:41.648156
#7 28.58 Selecting previously unselected package libdav1d6:amd64.
2025-Oct-27 16:58:41.749491
#7 28.59 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Oct-27 16:58:41.749491
#7 28.59 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:58:41.749491
#7 28.68 Selecting previously unselected package libgav1-1:amd64.
2025-Oct-27 16:58:41.749491
#7 28.69 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Oct-27 16:58:41.968778
#7 28.69 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:58:41.968778
#7 28.77 Selecting previously unselected package librav1e0:amd64.
2025-Oct-27 16:58:41.968778
#7 28.78 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Oct-27 16:58:41.968778
#7 28.78 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:58:41.968778
#7 28.90 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Oct-27 16:58:42.125501
#7 28.91 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Oct-27 16:58:42.125501
#7 28.91 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:58:42.255822
#7 29.19 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Oct-27 16:58:42.374715
#7 29.19 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Oct-27 16:58:42.374715
#7 29.20 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:58:42.374715
#7 29.25 Selecting previously unselected package libyuv0:amd64.
2025-Oct-27 16:58:42.374715
#7 29.25 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Oct-27 16:58:42.374715
#7 29.26 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:58:42.374715
#7 29.31 Selecting previously unselected package libavif15:amd64.
2025-Oct-27 16:58:42.516890
#7 29.31 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:58:42.516890
#7 29.32 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:58:42.516890
#7 29.37 Selecting previously unselected package libbrotli1:amd64.
2025-Oct-27 16:58:42.516890
#7 29.37 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Oct-27 16:58:42.516890
#7 29.37 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:58:42.516890
#7 29.45 Selecting previously unselected package libbsd0:amd64.
2025-Oct-27 16:58:42.632106
#7 29.46 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Oct-27 16:58:42.632106
#7 29.46 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:58:42.632106
#7 29.51 Selecting previously unselected package libpng16-16:amd64.
2025-Oct-27 16:58:42.632106
#7 29.51 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Oct-27 16:58:42.632106
#7 29.52 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:58:42.632106
#7 29.57 Selecting previously unselected package libfreetype6:amd64.
2025-Oct-27 16:58:42.772412
#7 29.57 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Oct-27 16:58:42.772412
#7 29.57 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:58:42.772412
#7 29.65 Selecting previously unselected package libfontconfig1:amd64.
2025-Oct-27 16:58:42.772412
#7 29.65 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Oct-27 16:58:42.772412
#7 29.65 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:58:42.772412
#7 29.71 Selecting previously unselected package libde265-0:amd64.
2025-Oct-27 16:58:42.874692
#7 29.71 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Oct-27 16:58:42.874692
#7 29.71 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:58:42.874692
#7 29.76 Selecting previously unselected package libnuma1:amd64.
2025-Oct-27 16:58:42.874692
#7 29.77 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Oct-27 16:58:42.874692
#7 29.77 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:58:42.874692
#7 29.81 Selecting previously unselected package libx265-199:amd64.
2025-Oct-27 16:58:42.874692
#7 29.81 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Oct-27 16:58:43.028361
#7 29.81 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:58:43.051311
#7 29.99 Selecting previously unselected package libheif1:amd64.
2025-Oct-27 16:58:43.157910
#7 29.99 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:58:43.157910
#7 29.99 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:58:43.157910
#7 30.05 Selecting previously unselected package libdeflate0:amd64.
2025-Oct-27 16:58:43.157910
#7 30.05 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Oct-27 16:58:43.157910
#7 30.05 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:58:43.157910
#7 30.09 Selecting previously unselected package libjbig0:amd64.
2025-Oct-27 16:58:43.259454
#7 30.10 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Oct-27 16:58:43.259454
#7 30.10 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:58:43.259454
#7 30.14 Selecting previously unselected package liblerc4:amd64.
2025-Oct-27 16:58:43.259454
#7 30.14 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Oct-27 16:58:43.259454
#7 30.15 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:58:43.259454
#7 30.20 Selecting previously unselected package libwebp7:amd64.
2025-Oct-27 16:58:43.396442
#7 30.20 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Oct-27 16:58:43.396442
#7 30.20 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:58:43.396442
#7 30.28 Selecting previously unselected package libtiff6:amd64.
2025-Oct-27 16:58:43.396442
#7 30.28 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Oct-27 16:58:43.396442
#7 30.28 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:58:43.396442
#7 30.33 Selecting previously unselected package libxau6:amd64.
2025-Oct-27 16:58:43.539042
#7 30.34 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Oct-27 16:58:43.539042
#7 30.34 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:58:43.539042
#7 30.38 Selecting previously unselected package libxdmcp6:amd64.
2025-Oct-27 16:58:43.539042
#7 30.38 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Oct-27 16:58:43.539042
#7 30.38 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:58:43.539042
#7 30.42 Selecting previously unselected package libxcb1:amd64.
2025-Oct-27 16:58:43.539042
#7 30.42 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Oct-27 16:58:43.539042
#7 30.43 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:58:43.539042
#7 30.47 Selecting previously unselected package libx11-data.
2025-Oct-27 16:58:43.731093
#7 30.48 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Oct-27 16:58:43.731093
#7 30.48 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:58:43.731093
#7 30.56 Selecting previously unselected package libx11-6:amd64.
2025-Oct-27 16:58:43.731093
#7 30.57 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Oct-27 16:58:43.731093
#7 30.57 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:58:43.731093
#7 30.67 Selecting previously unselected package libxpm4:amd64.
2025-Oct-27 16:58:43.876819
#7 30.67 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Oct-27 16:58:43.876819
#7 30.67 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:58:43.876819
#7 30.71 Selecting previously unselected package libgd3:amd64.
2025-Oct-27 16:58:43.876819
#7 30.71 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Oct-27 16:58:43.876819
#7 30.71 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:58:43.876819
#7 30.76 Selecting previously unselected package libc-devtools.
2025-Oct-27 16:58:43.876819
#7 30.76 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:58:43.876819
#7 30.76 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:58:43.876819
#7 30.81 Selecting previously unselected package libgpm2:amd64.
2025-Oct-27 16:58:43.993186
#7 30.81 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Oct-27 16:58:43.993186
#7 30.82 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:58:43.993186
#7 30.85 Selecting previously unselected package make.
2025-Oct-27 16:58:43.993186
#7 30.85 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Oct-27 16:58:43.993186
#7 30.85 Unpacking make (4.3-4.1) ...
2025-Oct-27 16:58:43.993186
#7 30.93 Selecting previously unselected package manpages-dev.
2025-Oct-27 16:58:44.149658
#7 30.93 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Oct-27 16:58:44.149658
#7 30.93 Unpacking manpages-dev (6.03-2) ...
2025-Oct-27 16:58:44.332438
#7 31.27 Setting up media-types (10.0.0) ...
2025-Oct-27 16:58:44.433903
#7 31.28 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:58:44.433903
#7 31.29 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:58:44.433903
#7 31.30 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:58:44.433903
#7 31.30 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:58:44.433903
#7 31.31 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:58:44.433903
#7 31.31 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:58:44.433903
#7 31.32 Setting up manpages (6.03-2) ...
2025-Oct-27 16:58:44.433903
#7 31.33 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:58:44.433903
#7 31.33 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:58:44.433903
#7 31.34 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:58:44.433903
#7 31.35 Setting up binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:58:44.433903
#7 31.35 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:58:44.433903
#7 31.36 Setting up linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:58:44.433903
#7 31.37 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:58:44.535781
#7 31.38 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:44.535781
#7 31.38 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:58:44.535781
#7 31.39 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.535781
#7 31.40 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:58:44.535781
#7 31.41 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:58:44.535781
#7 31.41 Setting up libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:58:44.535781
#7 31.42 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:44.535781
#7 31.42 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:58:44.535781
#7 31.43 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:58:44.535781
#7 31.44 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:58:44.535781
#7 31.44 Setting up make (4.3-4.1) ...
2025-Oct-27 16:58:44.535781
#7 31.45 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:58:44.535781
#7 31.45 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.535781
#7 31.46 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:58:44.535781
#7 31.47 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:58:44.535781
#7 31.47 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.637413
#7 31.48 Setting up fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:58:44.637413
#7 31.51 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:58:44.637413
#7 31.52 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:58:44.637413
#7 31.53 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:44.637413
#7 31.53 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:58:44.637413
#7 31.54 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:58:44.637413
#7 31.55 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.637413
#7 31.55 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:58:44.637413
#7 31.56 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:58:44.637413
#7 31.57 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:58:44.743149
#7 31.58 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.743149
#7 31.59 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:44.743149
#7 31.59 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.743149
#7 31.60 Setting up libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:58:44.743149
#7 31.61 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:58:44.743149
#7 31.62 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:58:44.743149
#7 31.62 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:58:44.743149
#7 31.63 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:58:44.743149
#7 31.64 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:58:44.743149
#7 31.65 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:58:44.743149
#7 31.65 Setting up readline-common (8.2-1.3) ...
2025-Oct-27 16:58:44.743149
#7 31.66 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.743149
#7 31.67 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.743149
#7 31.68 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.936662
#7 31.69 Setting up libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:58:44.936662
#7 31.69 Setting up manpages-dev (6.03-2) ...
2025-Oct-27 16:58:44.936662
#7 31.70 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:58:44.936662
#7 31.71 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:44.936662
#7 31.72 Setting up libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:58:44.936662
#7 31.73 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:58:44.936662
#7 31.73 Setting up fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:58:44.936662
#7 31.87 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:58:44.936662
#7 31.87 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:58:44.936662
#7 31.87 debconf: falling back to frontend: Readline
2025-Oct-27 16:58:45.087445
#7 31.87 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:58:45.087445
#7 31.87 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:58:45.087445
#7 31.87 debconf: falling back to frontend: Teletype
2025-Oct-27 16:58:45.156513
#7 32.09 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:58:45.273745
#7 32.10 Setting up ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:58:45.273745
#7 32.21 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:58:45.273745
#7 32.21 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:58:45.273745
#7 32.21 debconf: falling back to frontend: Readline
2025-Oct-27 16:58:45.423893
#7 32.21 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:58:45.423893
#7 32.21 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:58:45.423893
#7 32.21 debconf: falling back to frontend: Teletype
2025-Oct-27 16:58:46.100281
#7 33.04 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:58:47.219145
#7 34.16 142 added, 0 removed; done.
2025-Oct-27 16:58:47.324445
#7 34.18 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:58:47.324445
#7 34.19 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:58:47.324445
#7 34.20 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:47.324445
#7 34.20 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:58:47.324445
#7 34.21 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:58:47.324445
#7 34.22 Setting up cpp (4:12.2.0-3) ...
2025-Oct-27 16:58:47.324445
#7 34.23 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:58:47.324445
#7 34.24 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:58:47.324445
#7 34.25 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:58:47.324445
#7 34.25 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:58:47.324445
#7 34.26 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:58:47.430970
#7 34.27 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:58:47.430970
#7 34.27 Setting up binutils (2.40-2) ...
2025-Oct-27 16:58:47.430970
#7 34.28 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:58:47.430970
#7 34.29 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:47.430970
#7 34.30 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:58:47.430970
#7 34.31 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:58:47.430970
#7 34.31 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:58:47.430970
#7 34.32 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:47.430970
#7 34.32 Setting up gcc (4:12.2.0-3) ...
2025-Oct-27 16:58:47.430970
#7 34.34 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:58:47.430970
#7 34.35 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:58:47.430970
#7 34.36 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:58:47.430970
#7 34.37 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:58:48.420843
#7 35.36 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:48.566481
#7 35.37 Setting up python3 (3.11.2-1+b1) ...
2025-Oct-27 16:58:48.566481
#7 35.38 running python rtupdate hooks for python3.11...
2025-Oct-27 16:58:48.566481
#7 35.38 running python post-rtupdate hooks for python3.11...
2025-Oct-27 16:58:48.566481
#7 35.50 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:58:48.783474
#7 35.51 Setting up g++ (4:12.2.0-3) ...
2025-Oct-27 16:58:48.783474
#7 35.52 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Oct-27 16:58:48.783474
#7 35.52 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:58:48.783474
#7 35.56 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:58:48.783474
#7 35.57 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:58:49.443475
#7 36.38 0 added, 0 removed; done.
2025-Oct-27 16:58:49.443475
#7 36.38 Running hooks in /etc/ca-certificates/update.d...
2025-Oct-27 16:58:49.596875
#7 36.38 done.
2025-Oct-27 16:58:49.671512
#7 DONE 36.6s
2025-Oct-27 16:58:49.919050
#8 [4/9] COPY package*.json ./
2025-Oct-27 16:58:49.919050
#8 DONE 0.0s
2025-Oct-27 16:58:49.919050
2025-Oct-27 16:58:49.919050
#9 [5/9] COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:58:49.919050
#9 DONE 0.0s
2025-Oct-27 16:58:49.919050
2025-Oct-27 16:58:49.919050
#10 [6/9] COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:58:49.919050
#10 DONE 0.0s
2025-Oct-27 16:58:49.919050
2025-Oct-27 16:58:49.919050
#11 [7/9] RUN npm ci
2025-Oct-27 16:59:12.050220
#11 22.28
2025-Oct-27 16:59:12.050220
#11 22.28 added 282 packages, and audited 285 packages in 22s
2025-Oct-27 16:59:12.050220
#11 22.28
2025-Oct-27 16:59:12.050220
#11 22.28 34 packages are looking for funding
2025-Oct-27 16:59:12.050220
#11 22.28   run `npm fund` for details
2025-Oct-27 16:59:12.205293
#11 22.28
2025-Oct-27 16:59:12.205293
#11 22.28 2 moderate severity vulnerabilities
2025-Oct-27 16:59:12.205293
#11 22.28
2025-Oct-27 16:59:12.205293
#11 22.28 To address all issues, run:
2025-Oct-27 16:59:12.205293
#11 22.28   npm audit fix
2025-Oct-27 16:59:12.205293
#11 22.28
2025-Oct-27 16:59:12.205293
#11 22.28 Run `npm audit` for details.
2025-Oct-27 16:59:12.205293
#11 22.29 npm notice
2025-Oct-27 16:59:12.205293
#11 22.29 npm notice New major version of npm available! 10.9.4 -> 11.6.2
2025-Oct-27 16:59:12.205293
#11 22.29 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.2
2025-Oct-27 16:59:12.205293
#11 22.29 npm notice To update run: npm install -g npm@11.6.2
2025-Oct-27 16:59:12.205293
#11 22.29 npm notice
2025-Oct-27 16:59:12.537370
#11 DONE 22.8s
2025-Oct-27 16:59:12.771384
#12 [8/9] COPY . .
2025-Oct-27 16:59:12.771384
#12 DONE 0.1s
2025-Oct-27 16:59:12.771384
2025-Oct-27 16:59:12.771384
#13 [9/9] RUN npm run build
2025-Oct-27 16:59:12.869347
#13 0.249
2025-Oct-27 16:59:12.869347
#13 0.249 > renting-management-app@1.0.0 build
2025-Oct-27 16:59:12.869347
#13 0.249 > npm run build:frontend && npm run build:backend
2025-Oct-27 16:59:12.869347
#13 0.249
2025-Oct-27 16:59:13.046425
#13 0.426
2025-Oct-27 16:59:13.046425
#13 0.426 > renting-management-app@1.0.0 build:frontend
2025-Oct-27 16:59:13.046425
#13 0.426 > cd apps/frontend && npm run build
2025-Oct-27 16:59:13.046425
#13 0.426
2025-Oct-27 16:59:13.316020
#13 0.695
2025-Oct-27 16:59:13.316020
#13 0.695 > frontend@0.1.0 build
2025-Oct-27 16:59:13.316020
#13 0.695 > next build --turbopack
2025-Oct-27 16:59:13.316020
#13 0.695
2025-Oct-27 16:59:14.624066
#13 2.003 Attention: Next.js now collects completely anonymous telemetry regarding usage.
2025-Oct-27 16:59:14.824928
#13 2.004 This information is used to shape Next.js' roadmap and prioritize features.
2025-Oct-27 16:59:14.824928
#13 2.004 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
2025-Oct-27 16:59:14.824928
#13 2.004 https://nextjs.org/telemetry
2025-Oct-27 16:59:14.824928
#13 2.004
2025-Oct-27 16:59:14.824928
#13 2.099    ▲ Next.js 15.5.4 (Turbopack)
2025-Oct-27 16:59:14.824928
#13 2.100
2025-Oct-27 16:59:14.824928
#13 2.204    Creating an optimized production build ...
2025-Oct-27 16:59:18.725480
#13 6.104 (node:93) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///app/apps/frontend/postcss.config.js is not specified and it doesn't parse as CommonJS.
2025-Oct-27 16:59:18.725480
#13 6.104 Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
2025-Oct-27 16:59:18.725480
#13 6.104 To eliminate this warning, add "type": "module" to /app/apps/frontend/package.json.
2025-Oct-27 16:59:18.725480
#13 6.104 (Use `node --trace-warnings ...` to show where the warning was created)
2025-Oct-27 16:59:32.411297
#13 19.79  ✓ Finished writing to disk in 27ms
2025-Oct-27 16:59:32.590589
#13 19.81
2025-Oct-27 16:59:32.590589
#13 19.81 > Build error occurred
2025-Oct-27 16:59:32.590589
#13 19.82 [Error: Turbopack build failed with 1 errors:
2025-Oct-27 16:59:32.590589
#13 19.82 ./apps/frontend/src/app/globals.css
2025-Oct-27 16:59:32.590589
#13 19.82 Error evaluating Node.js code
2025-Oct-27 16:59:32.590589
#13 19.82 Error: Cannot find module '@tailwindcss/postcss'
2025-Oct-27 16:59:32.590589
#13 19.82 Require stack:
2025-Oct-27 16:59:32.590589
#13 19.82 - /app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js
2025-Oct-27 16:59:32.590589
#13 19.82 - /app/apps/frontend/.next/build/chunks/[turbopack]_runtime.js
2025-Oct-27 16:59:32.590589
#13 19.82 - /app/apps/frontend/.next/postcss.js
2025-Oct-27 16:59:32.590589
#13 19.82     [at Function._resolveFilename (node:internal/modules/cjs/loader:1383:15)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at defaultResolveImpl (node:internal/modules/cjs/loader:1025:19)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1030:22)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at Function._load (node:internal/modules/cjs/loader:1192:37)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at TracingChannel.traceSync (node:diagnostics_channel:328:14)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at wrapModuleLoad (node:internal/modules/cjs/loader:237:24)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at Module.require (node:internal/modules/cjs/loader:1463:12)]
2025-Oct-27 16:59:32.590589
#13 19.82     [at require (node:internal/modules/helpers:147:16)]
2025-Oct-27 16:59:32.590589
#13 19.82     at turbopack:///[turbopack-node]/transforms/postcss.ts:49:25 [/app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js:160:33]
2025-Oct-27 16:59:32.590589
#13 19.82     [at <anonymous>]
2025-Oct-27 16:59:32.590589
#13 19.82
2025-Oct-27 16:59:32.590589
#13 19.82 ]
2025-Oct-27 16:59:38.536241
#13 25.92 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:59:38.641699
#13 25.92 npm error code 1
2025-Oct-27 16:59:38.641699
#13 25.92 npm error path /app/apps/frontend
2025-Oct-27 16:59:38.641699
#13 25.92 npm error workspace frontend@0.1.0
2025-Oct-27 16:59:38.641699
#13 25.92 npm error location /app/apps/frontend
2025-Oct-27 16:59:38.641699
#13 25.92 npm error command failed
2025-Oct-27 16:59:38.641699
#13 25.92 npm error command sh -c next build --turbopack
2025-Oct-27 16:59:38.641699
#13 ERROR: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:59:38.641699
------
2025-Oct-27 16:59:38.641699
> [9/9] RUN npm run build:
2025-Oct-27 16:59:38.641699
19.82     [at <anonymous>]
2025-Oct-27 16:59:38.641699
19.82
2025-Oct-27 16:59:38.641699
19.82 ]
2025-Oct-27 16:59:38.641699
25.92 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:59:38.641699
25.92 npm error code 1
2025-Oct-27 16:59:38.641699
25.92 npm error path /app/apps/frontend
2025-Oct-27 16:59:38.641699
25.92 npm error workspace frontend@0.1.0
2025-Oct-27 16:59:38.641699
25.92 npm error location /app/apps/frontend
2025-Oct-27 16:59:38.641699
25.92 npm error command failed
2025-Oct-27 16:59:38.641699
25.92 npm error command sh -c next build --turbopack
2025-Oct-27 16:59:38.641699
------
2025-Oct-27 16:59:38.653470
Dockerfile:53
2025-Oct-27 16:59:38.653470
--------------------
2025-Oct-27 16:59:38.653470
51 |     ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-27 16:59:38.653470
52 |
2025-Oct-27 16:59:38.653470
53 | >>> RUN npm run build
2025-Oct-27 16:59:38.653470
54 |
2025-Oct-27 16:59:38.653470
55 |     # Expose port (adjust based on your needs)
2025-Oct-27 16:59:38.653470
--------------------
2025-Oct-27 16:59:38.653470
ERROR: failed to build: failed to solve: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:59:38.670778
exit status 1
2025-Oct-27 16:59:38.720573
Oops something is not okay, are you okay? 😢
2025-Oct-27 16:59:38.736724
#0 building with "default" instance using docker driver
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#1 [internal] load build definition from Dockerfile
2025-Oct-27 16:59:38.736724
#1 transferring dockerfile: 1.78kB done
2025-Oct-27 16:59:38.736724
#1 DONE 0.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Oct-27 16:59:38.736724
#2 DONE 1.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#3 [internal] load .dockerignore
2025-Oct-27 16:59:38.736724
#3 transferring context: 163B done
2025-Oct-27 16:59:38.736724
#3 DONE 0.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#4 [1/9] FROM docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b
2025-Oct-27 16:59:38.736724
#4 DONE 0.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#5 [2/9] WORKDIR /app
2025-Oct-27 16:59:38.736724
#5 CACHED
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#6 [internal] load build context
2025-Oct-27 16:59:38.736724
#6 transferring context: 2.18MB 0.1s done
2025-Oct-27 16:59:38.736724
#6 DONE 0.1s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#7 [3/9] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:59:38.736724
#7 5.452 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Oct-27 16:59:38.736724
#7 5.475 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Oct-27 16:59:38.736724
#7 5.484 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Oct-27 16:59:38.736724
#7 5.602 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Oct-27 16:59:38.736724
#7 5.699 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Oct-27 16:59:38.736724
#7 5.794 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [283 kB]
2025-Oct-27 16:59:38.736724
#7 7.310 Fetched 9336 kB in 7s (1301 kB/s)
2025-Oct-27 16:59:38.736724
#7 7.310 Reading package lists...
2025-Oct-27 16:59:38.736724
#7 8.137 Reading package lists...
2025-Oct-27 16:59:38.736724
#7 8.968 Building dependency tree...
2025-Oct-27 16:59:38.736724
#7 9.212 Reading state information...
2025-Oct-27 16:59:38.736724
#7 9.501 The following additional packages will be installed:
2025-Oct-27 16:59:38.736724
#7 9.501   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:59:38.736724
#7 9.502   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Oct-27 16:59:38.736724
#7 9.502   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Oct-27 16:59:38.736724
#7 9.502   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Oct-27 16:59:38.736724
#7 9.502   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Oct-27 16:59:38.736724
#7 9.502   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Oct-27 16:59:38.736724
#7 9.502   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Oct-27 16:59:38.736724
#7 9.502   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Oct-27 16:59:38.736724
#7 9.502   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Oct-27 16:59:38.736724
#7 9.502   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Oct-27 16:59:38.736724
#7 9.504   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Oct-27 16:59:38.736724
#7 9.504   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Oct-27 16:59:38.736724
#7 9.504   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Oct-27 16:59:38.736724
#7 9.504   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Oct-27 16:59:38.736724
#7 9.504   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Oct-27 16:59:38.736724
#7 9.504   rpcsvc-proto
2025-Oct-27 16:59:38.736724
#7 9.506 Suggested packages:
2025-Oct-27 16:59:38.736724
#7 9.506   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Oct-27 16:59:38.736724
#7 9.506   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Oct-27 16:59:38.736724
#7 9.506   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Oct-27 16:59:38.736724
#7 9.506   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Oct-27 16:59:38.736724
#7 9.506   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Oct-27 16:59:38.736724
#7 10.22 The following NEW packages will be installed:
2025-Oct-27 16:59:38.736724
#7 10.22   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:59:38.736724
#7 10.22   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Oct-27 16:59:38.736724
#7 10.22   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Oct-27 16:59:38.736724
#7 10.22   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Oct-27 16:59:38.736724
#7 10.22   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Oct-27 16:59:38.736724
#7 10.22   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Oct-27 16:59:38.736724
#7 10.22   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Oct-27 16:59:38.736724
#7 10.22   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Oct-27 16:59:38.736724
#7 10.22   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Oct-27 16:59:38.736724
#7 10.22   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Oct-27 16:59:38.736724
#7 10.22   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Oct-27 16:59:38.736724
#7 10.22   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Oct-27 16:59:38.736724
#7 10.22   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Oct-27 16:59:38.736724
#7 10.22   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Oct-27 16:59:38.736724
#7 10.22   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Oct-27 16:59:38.736724
#7 10.22   python3.11-minimal readline-common rpcsvc-proto
2025-Oct-27 16:59:38.736724
#7 16.40 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Oct-27 16:59:38.736724
#7 16.40 Need to get 91.3 MB of archives.
2025-Oct-27 16:59:38.736724
#7 16.40 After this operation, 354 MB of additional disk space will be used.
2025-Oct-27 16:59:38.736724
#7 16.40 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Oct-27 16:59:38.736724
#7 16.44 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Oct-27 16:59:38.736724
#7 16.45 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Oct-27 16:59:38.736724
#7 16.45 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Oct-27 16:59:38.736724
#7 16.47 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:59:38.736724
#7 16.47 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Oct-27 16:59:38.736724
#7 16.47 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Oct-27 16:59:38.736724
#7 16.47 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Oct-27 16:59:38.736724
#7 16.47 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Oct-27 16:59:38.736724
#7 16.48 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Oct-27 16:59:38.736724
#7 16.50 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Oct-27 16:59:38.736724
#7 16.51 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Oct-27 16:59:38.736724
#7 16.52 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Oct-27 16:59:38.736724
#7 16.52 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:59:38.736724
#7 16.52 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Oct-27 16:59:38.736724
#7 16.53 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Oct-27 16:59:38.736724
#7 16.54 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Oct-27 16:59:38.736724
#7 16.54 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Oct-27 16:59:38.736724
#7 16.55 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Oct-27 16:59:38.736724
#7 16.58 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Oct-27 16:59:38.736724
#7 16.58 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Oct-27 16:59:38.736724
#7 16.59 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Oct-27 16:59:38.736724
#7 16.59 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Oct-27 16:59:38.736724
#7 16.60 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Oct-27 16:59:38.736724
#7 16.60 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Oct-27 16:59:38.736724
#7 16.62 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Oct-27 16:59:38.736724
#7 16.62 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Oct-27 16:59:38.736724
#7 16.63 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Oct-27 16:59:38.736724
#7 16.63 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Oct-27 16:59:38.736724
#7 16.63 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Oct-27 16:59:38.736724
#7 16.73 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Oct-27 16:59:38.736724
#7 16.73 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Oct-27 16:59:38.736724
#7 16.74 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Oct-27 16:59:38.736724
#7 16.74 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Oct-27 16:59:38.736724
#7 16.74 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Oct-27 16:59:38.736724
#7 16.74 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Oct-27 16:59:38.736724
#7 16.74 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Oct-27 16:59:38.736724
#7 16.74 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Oct-27 16:59:38.736724
#7 16.76 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Oct-27 16:59:38.736724
#7 16.77 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Oct-27 16:59:38.736724
#7 16.79 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Oct-27 16:59:38.736724
#7 16.80 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Oct-27 16:59:38.736724
#7 16.80 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Oct-27 16:59:38.736724
#7 16.82 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Oct-27 16:59:38.736724
#7 17.01 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Oct-27 16:59:38.736724
#7 17.01 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Oct-27 16:59:38.736724
#7 17.01 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.153-1 [2192 kB]
2025-Oct-27 16:59:38.736724
#7 17.02 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Oct-27 16:59:38.736724
#7 17.02 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Oct-27 16:59:38.736724
#7 17.03 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Oct-27 16:59:38.736724
#7 17.03 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Oct-27 16:59:38.736724
#7 17.03 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Oct-27 16:59:38.736724
#7 17.05 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Oct-27 16:59:38.736724
#7 17.07 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Oct-27 16:59:38.736724
#7 17.17 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Oct-27 16:59:38.736724
#7 17.17 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Oct-27 16:59:38.736724
#7 17.17 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Oct-27 16:59:38.736724
#7 17.20 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Oct-27 16:59:38.736724
#7 17.20 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Oct-27 16:59:38.736724
#7 17.21 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Oct-27 16:59:38.736724
#7 17.22 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Oct-27 16:59:38.736724
#7 17.24 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Oct-27 16:59:38.736724
#7 17.24 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Oct-27 16:59:38.736724
#7 17.25 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Oct-27 16:59:38.736724
#7 17.25 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Oct-27 16:59:38.736724
#7 17.25 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Oct-27 16:59:38.736724
#7 17.25 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Oct-27 16:59:38.736724
#7 17.25 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Oct-27 16:59:38.736724
#7 17.26 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Oct-27 16:59:38.736724
#7 17.27 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Oct-27 16:59:38.736724
#7 17.27 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Oct-27 16:59:38.736724
#7 17.27 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Oct-27 16:59:38.736724
#7 17.28 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Oct-27 16:59:38.736724
#7 17.28 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Oct-27 16:59:38.736724
#7 17.28 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Oct-27 16:59:38.736724
#7 17.28 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Oct-27 16:59:38.736724
#7 17.29 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Oct-27 16:59:38.736724
#7 17.29 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Oct-27 16:59:38.736724
#7 17.29 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Oct-27 16:59:38.736724
#7 17.29 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Oct-27 16:59:38.736724
#7 17.29 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Oct-27 16:59:38.736724
#7 17.30 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Oct-27 16:59:38.736724
#7 17.30 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Oct-27 16:59:38.736724
#7 17.31 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Oct-27 16:59:38.736724
#7 17.31 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Oct-27 16:59:38.736724
#7 17.31 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Oct-27 16:59:38.736724
#7 17.31 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Oct-27 16:59:38.736724
#7 17.31 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Oct-27 16:59:38.736724
#7 17.32 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Oct-27 16:59:38.736724
#7 17.52 debconf: delaying package configuration, since apt-utils is not installed
2025-Oct-27 16:59:38.736724
#7 17.58 Fetched 91.3 MB in 7s (12.9 MB/s)
2025-Oct-27 16:59:38.736724
#7 17.61 Selecting previously unselected package libssl3:amd64.
2025-Oct-27 16:59:38.736724
#7 17.61 (Reading database ... 
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database ... 55%
(Reading database ... 60%
(Reading database ... 65%
(Reading database ... 70%
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6095 files and directories currently installed.)
2025-Oct-27 16:59:38.736724
#7 17.63 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 17.63 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:59:38.736724
#7 17.87 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Oct-27 16:59:38.736724
#7 17.88 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 17.88 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 18.01 Selecting previously unselected package libexpat1:amd64.
2025-Oct-27 16:59:38.736724
#7 18.01 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 18.01 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 18.06 Selecting previously unselected package python3.11-minimal.
2025-Oct-27 16:59:38.736724
#7 18.06 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 18.06 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 18.37 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:59:38.736724
#7 18.38 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 18.39 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 18.40 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 19.39 Selecting previously unselected package python3-minimal.
2025-Oct-27 16:59:38.736724
#7 19.39 (Reading database ... 
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database ... 55%
(Reading database ... 60%
(Reading database ... 65%
(Reading database ... 70%
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6423 files and directories currently installed.)
2025-Oct-27 16:59:38.736724
#7 19.40 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.40 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 19.44 Selecting previously unselected package media-types.
2025-Oct-27 16:59:38.736724
#7 19.44 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Oct-27 16:59:38.736724
#7 19.44 Unpacking media-types (10.0.0) ...
2025-Oct-27 16:59:38.736724
#7 19.47 Selecting previously unselected package libncursesw6:amd64.
2025-Oct-27 16:59:38.736724
#7 19.48 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.48 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:59:38.736724
#7 19.52 Selecting previously unselected package libkrb5support0:amd64.
2025-Oct-27 16:59:38.736724
#7 19.53 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.53 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 19.57 Selecting previously unselected package libk5crypto3:amd64.
2025-Oct-27 16:59:38.736724
#7 19.58 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.58 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 19.62 Selecting previously unselected package libkeyutils1:amd64.
2025-Oct-27 16:59:38.736724
#7 19.62 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.62 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:59:38.736724
#7 19.65 Selecting previously unselected package libkrb5-3:amd64.
2025-Oct-27 16:59:38.736724
#7 19.65 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.65 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 19.73 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Oct-27 16:59:38.736724
#7 19.73 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.73 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 19.78 Selecting previously unselected package libtirpc-common.
2025-Oct-27 16:59:38.736724
#7 19.78 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Oct-27 16:59:38.736724
#7 19.79 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:59:38.736724
#7 19.82 Selecting previously unselected package libtirpc3:amd64.
2025-Oct-27 16:59:38.736724
#7 19.82 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.83 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:59:38.736724
#7 19.88 Selecting previously unselected package libnsl2:amd64.
2025-Oct-27 16:59:38.736724
#7 19.89 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.89 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:59:38.736724
#7 19.93 Selecting previously unselected package readline-common.
2025-Oct-27 16:59:38.736724
#7 19.93 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Oct-27 16:59:38.736724
#7 19.94 Unpacking readline-common (8.2-1.3) ...
2025-Oct-27 16:59:38.736724
#7 19.97 Selecting previously unselected package libreadline8:amd64.
2025-Oct-27 16:59:38.736724
#7 19.98 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 19.98 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:59:38.736724
#7 20.03 Selecting previously unselected package libsqlite3-0:amd64.
2025-Oct-27 16:59:38.736724
#7 20.03 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 20.03 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 20.13 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Oct-27 16:59:38.736724
#7 20.14 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 20.14 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 20.38 Selecting previously unselected package python3.11.
2025-Oct-27 16:59:38.736724
#7 20.38 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 20.38 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 20.43 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Oct-27 16:59:38.736724
#7 20.44 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 20.44 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 20.47 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 20.69 Selecting previously unselected package python3.
2025-Oct-27 16:59:38.736724
#7 20.69 (Reading database ... 
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database ... 55%
(Reading database ... 60%
(Reading database ... 65%
(Reading database ... 70%
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6931 files and directories currently installed.)
2025-Oct-27 16:59:38.736724
#7 20.70 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 20.70 Unpacking python3 (3.11.2-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 20.74 Selecting previously unselected package openssl.
2025-Oct-27 16:59:38.736724
#7 20.74 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 20.74 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:59:38.736724
#7 20.92 Selecting previously unselected package ca-certificates.
2025-Oct-27 16:59:38.736724
#7 20.92 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Oct-27 16:59:38.736724
#7 20.92 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 20.98 Selecting previously unselected package krb5-locales.
2025-Oct-27 16:59:38.736724
#7 20.99 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Oct-27 16:59:38.736724
#7 20.99 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 21.02 Selecting previously unselected package manpages.
2025-Oct-27 16:59:38.736724
#7 21.03 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Oct-27 16:59:38.736724
#7 21.03 Unpacking manpages (6.03-2) ...
2025-Oct-27 16:59:38.736724
#7 21.16 Selecting previously unselected package binutils-common:amd64.
2025-Oct-27 16:59:38.736724
#7 21.16 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.16 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 21.45 Selecting previously unselected package libbinutils:amd64.
2025-Oct-27 16:59:38.736724
#7 21.46 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.46 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 21.55 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Oct-27 16:59:38.736724
#7 21.55 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.56 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 21.61 Selecting previously unselected package libctf0:amd64.
2025-Oct-27 16:59:38.736724
#7 21.62 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.62 Unpacking libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 21.67 Selecting previously unselected package libgprofng0:amd64.
2025-Oct-27 16:59:38.736724
#7 21.67 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.68 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 21.81 Selecting previously unselected package libjansson4:amd64.
2025-Oct-27 16:59:38.736724
#7 21.81 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.81 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:59:38.736724
#7 21.84 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Oct-27 16:59:38.736724
#7 21.85 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 21.85 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 22.16 Selecting previously unselected package binutils.
2025-Oct-27 16:59:38.736724
#7 22.16 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 22.16 Unpacking binutils (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 22.20 Selecting previously unselected package libisl23:amd64.
2025-Oct-27 16:59:38.736724
#7 22.20 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 22.20 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:59:38.736724
#7 22.30 Selecting previously unselected package libmpfr6:amd64.
2025-Oct-27 16:59:38.736724
#7 22.30 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 22.30 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:59:38.736724
#7 22.37 Selecting previously unselected package libmpc3:amd64.
2025-Oct-27 16:59:38.736724
#7 22.38 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 22.38 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:59:38.736724
#7 22.41 Selecting previously unselected package cpp-12.
2025-Oct-27 16:59:38.736724
#7 22.41 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 22.41 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 23.27 Selecting previously unselected package cpp.
2025-Oct-27 16:59:38.736724
#7 23.27 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.28 Unpacking cpp (4:12.2.0-3) ...
2025-Oct-27 16:59:38.736724
#7 23.31 Selecting previously unselected package fonts-dejavu-core.
2025-Oct-27 16:59:38.736724
#7 23.32 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Oct-27 16:59:38.736724
#7 23.32 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:59:38.736724
#7 23.48 Selecting previously unselected package fontconfig-config.
2025-Oct-27 16:59:38.736724
#7 23.48 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.67 Unpacking fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:59:38.736724
#7 23.73 Selecting previously unselected package libcc1-0:amd64.
2025-Oct-27 16:59:38.736724
#7 23.73 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.74 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 23.77 Selecting previously unselected package libgomp1:amd64.
2025-Oct-27 16:59:38.736724
#7 23.77 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.77 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 23.81 Selecting previously unselected package libitm1:amd64.
2025-Oct-27 16:59:38.736724
#7 23.81 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.81 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 23.85 Selecting previously unselected package libatomic1:amd64.
2025-Oct-27 16:59:38.736724
#7 23.86 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.86 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 23.90 Selecting previously unselected package libasan8:amd64.
2025-Oct-27 16:59:38.736724
#7 23.91 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 23.91 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 24.17 Selecting previously unselected package liblsan0:amd64.
2025-Oct-27 16:59:38.736724
#7 24.17 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 24.18 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 24.34 Selecting previously unselected package libtsan2:amd64.
2025-Oct-27 16:59:38.736724
#7 24.34 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 24.34 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 24.62 Selecting previously unselected package libubsan1:amd64.
2025-Oct-27 16:59:38.736724
#7 24.62 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 24.63 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 24.75 Selecting previously unselected package libquadmath0:amd64.
2025-Oct-27 16:59:38.736724
#7 24.75 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 24.75 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 24.79 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 24.80 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 24.80 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 25.05 Selecting previously unselected package gcc-12.
2025-Oct-27 16:59:38.736724
#7 25.05 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 25.06 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 26.27 Selecting previously unselected package gcc.
2025-Oct-27 16:59:38.736724
#7 26.27 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.27 Unpacking gcc (4:12.2.0-3) ...
2025-Oct-27 16:59:38.736724
#7 26.31 Selecting previously unselected package libc-dev-bin.
2025-Oct-27 16:59:38.736724
#7 26.31 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.31 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 26.35 Selecting previously unselected package linux-libc-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 26.36 Preparing to unpack .../33-linux-libc-dev_6.1.153-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.36 Unpacking linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:59:38.736724
#7 26.58 Selecting previously unselected package libcrypt-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 26.58 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.59 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:59:38.736724
#7 26.64 Selecting previously unselected package libtirpc-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 26.64 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.64 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:59:38.736724
#7 26.69 Selecting previously unselected package libnsl-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 26.69 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.69 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:59:38.736724
#7 26.73 Selecting previously unselected package rpcsvc-proto.
2025-Oct-27 16:59:38.736724
#7 26.73 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.73 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:59:38.736724
#7 26.77 Selecting previously unselected package libc6-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 26.77 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 26.78 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 27.01 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Oct-27 16:59:38.736724
#7 27.01 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 27.02 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 27.28 Selecting previously unselected package g++-12.
2025-Oct-27 16:59:38.736724
#7 27.28 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 27.28 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 28.23 Selecting previously unselected package g++.
2025-Oct-27 16:59:38.736724
#7 28.23 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.24 Unpacking g++ (4:12.2.0-3) ...
2025-Oct-27 16:59:38.736724
#7 28.26 Selecting previously unselected package libabsl20220623:amd64.
2025-Oct-27 16:59:38.736724
#7 28.27 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.27 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 28.36 Selecting previously unselected package libaom3:amd64.
2025-Oct-27 16:59:38.736724
#7 28.36 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.37 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 28.58 Selecting previously unselected package libdav1d6:amd64.
2025-Oct-27 16:59:38.736724
#7 28.59 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.59 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 28.68 Selecting previously unselected package libgav1-1:amd64.
2025-Oct-27 16:59:38.736724
#7 28.69 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.69 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 28.77 Selecting previously unselected package librav1e0:amd64.
2025-Oct-27 16:59:38.736724
#7 28.78 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.78 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:59:38.736724
#7 28.90 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Oct-27 16:59:38.736724
#7 28.91 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 28.91 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:59:38.736724
#7 29.19 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Oct-27 16:59:38.736724
#7 29.19 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.20 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:59:38.736724
#7 29.25 Selecting previously unselected package libyuv0:amd64.
2025-Oct-27 16:59:38.736724
#7 29.25 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.26 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:59:38.736724
#7 29.31 Selecting previously unselected package libavif15:amd64.
2025-Oct-27 16:59:38.736724
#7 29.31 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.32 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 29.37 Selecting previously unselected package libbrotli1:amd64.
2025-Oct-27 16:59:38.736724
#7 29.37 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.37 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:59:38.736724
#7 29.45 Selecting previously unselected package libbsd0:amd64.
2025-Oct-27 16:59:38.736724
#7 29.46 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.46 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:59:38.736724
#7 29.51 Selecting previously unselected package libpng16-16:amd64.
2025-Oct-27 16:59:38.736724
#7 29.51 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.52 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:59:38.736724
#7 29.57 Selecting previously unselected package libfreetype6:amd64.
2025-Oct-27 16:59:38.736724
#7 29.57 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.57 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 29.65 Selecting previously unselected package libfontconfig1:amd64.
2025-Oct-27 16:59:38.736724
#7 29.65 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.65 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:59:38.736724
#7 29.71 Selecting previously unselected package libde265-0:amd64.
2025-Oct-27 16:59:38.736724
#7 29.71 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.71 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 29.76 Selecting previously unselected package libnuma1:amd64.
2025-Oct-27 16:59:38.736724
#7 29.77 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.77 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:59:38.736724
#7 29.81 Selecting previously unselected package libx265-199:amd64.
2025-Oct-27 16:59:38.736724
#7 29.81 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.81 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:59:38.736724
#7 29.99 Selecting previously unselected package libheif1:amd64.
2025-Oct-27 16:59:38.736724
#7 29.99 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 29.99 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 30.05 Selecting previously unselected package libdeflate0:amd64.
2025-Oct-27 16:59:38.736724
#7 30.05 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.05 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:59:38.736724
#7 30.09 Selecting previously unselected package libjbig0:amd64.
2025-Oct-27 16:59:38.736724
#7 30.10 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.10 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:59:38.736724
#7 30.14 Selecting previously unselected package liblerc4:amd64.
2025-Oct-27 16:59:38.736724
#7 30.14 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.15 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:59:38.736724
#7 30.20 Selecting previously unselected package libwebp7:amd64.
2025-Oct-27 16:59:38.736724
#7 30.20 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.20 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 30.28 Selecting previously unselected package libtiff6:amd64.
2025-Oct-27 16:59:38.736724
#7 30.28 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.28 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:59:38.736724
#7 30.33 Selecting previously unselected package libxau6:amd64.
2025-Oct-27 16:59:38.736724
#7 30.34 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.34 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:59:38.736724
#7 30.38 Selecting previously unselected package libxdmcp6:amd64.
2025-Oct-27 16:59:38.736724
#7 30.38 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.38 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:59:38.736724
#7 30.42 Selecting previously unselected package libxcb1:amd64.
2025-Oct-27 16:59:38.736724
#7 30.42 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.43 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:59:38.736724
#7 30.47 Selecting previously unselected package libx11-data.
2025-Oct-27 16:59:38.736724
#7 30.48 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Oct-27 16:59:38.736724
#7 30.48 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 30.56 Selecting previously unselected package libx11-6:amd64.
2025-Oct-27 16:59:38.736724
#7 30.57 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.57 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 30.67 Selecting previously unselected package libxpm4:amd64.
2025-Oct-27 16:59:38.736724
#7 30.67 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.67 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 30.71 Selecting previously unselected package libgd3:amd64.
2025-Oct-27 16:59:38.736724
#7 30.71 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.71 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:59:38.736724
#7 30.76 Selecting previously unselected package libc-devtools.
2025-Oct-27 16:59:38.736724
#7 30.76 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.76 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 30.81 Selecting previously unselected package libgpm2:amd64.
2025-Oct-27 16:59:38.736724
#7 30.81 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.82 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:59:38.736724
#7 30.85 Selecting previously unselected package make.
2025-Oct-27 16:59:38.736724
#7 30.85 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Oct-27 16:59:38.736724
#7 30.85 Unpacking make (4.3-4.1) ...
2025-Oct-27 16:59:38.736724
#7 30.93 Selecting previously unselected package manpages-dev.
2025-Oct-27 16:59:38.736724
#7 30.93 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Oct-27 16:59:38.736724
#7 30.93 Unpacking manpages-dev (6.03-2) ...
2025-Oct-27 16:59:38.736724
#7 31.27 Setting up media-types (10.0.0) ...
2025-Oct-27 16:59:38.736724
#7 31.28 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 31.29 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 31.30 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:59:38.736724
#7 31.30 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:59:38.736724
#7 31.31 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:59:38.736724
#7 31.31 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:59:38.736724
#7 31.32 Setting up manpages (6.03-2) ...
2025-Oct-27 16:59:38.736724
#7 31.33 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:59:38.736724
#7 31.33 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:59:38.736724
#7 31.34 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 31.35 Setting up binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 31.35 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:59:38.736724
#7 31.36 Setting up linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:59:38.736724
#7 31.37 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 31.38 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 31.38 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:59:38.736724
#7 31.39 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.40 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:59:38.736724
#7 31.41 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:59:38.736724
#7 31.41 Setting up libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:59:38.736724
#7 31.42 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 31.42 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:59:38.736724
#7 31.43 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:59:38.736724
#7 31.44 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 31.44 Setting up make (4.3-4.1) ...
2025-Oct-27 16:59:38.736724
#7 31.45 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:59:38.736724
#7 31.45 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.46 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:59:38.736724
#7 31.47 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:59:38.736724
#7 31.47 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.48 Setting up fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:59:38.736724
#7 31.51 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 31.52 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:59:38.736724
#7 31.53 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 31.53 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.54 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.55 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.55 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:59:38.736724
#7 31.56 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:59:38.736724
#7 31.57 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:59:38.736724
#7 31.58 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.59 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 31.59 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.60 Setting up libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 31.61 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:59:38.736724
#7 31.62 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 31.62 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 31.63 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:59:38.736724
#7 31.64 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:59:38.736724
#7 31.65 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:59:38.736724
#7 31.65 Setting up readline-common (8.2-1.3) ...
2025-Oct-27 16:59:38.736724
#7 31.66 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.67 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.68 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.69 Setting up libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 31.69 Setting up manpages-dev (6.03-2) ...
2025-Oct-27 16:59:38.736724
#7 31.70 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:59:38.736724
#7 31.71 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.72 Setting up libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:59:38.736724
#7 31.73 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 31.73 Setting up fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:59:38.736724
#7 31.87 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:59:38.736724
#7 31.87 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:59:38.736724
#7 31.87 debconf: falling back to frontend: Readline
2025-Oct-27 16:59:38.736724
#7 31.87 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:59:38.736724
#7 31.87 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:59:38.736724
#7 31.87 debconf: falling back to frontend: Teletype
2025-Oct-27 16:59:38.736724
#7 32.09 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:59:38.736724
#7 32.10 Setting up ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 32.21 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:59:38.736724
#7 32.21 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:59:38.736724
#7 32.21 debconf: falling back to frontend: Readline
2025-Oct-27 16:59:38.736724
#7 32.21 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:59:38.736724
#7 32.21 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:59:38.736724
#7 32.21 debconf: falling back to frontend: Teletype
2025-Oct-27 16:59:38.736724
#7 33.04 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:59:38.736724
#7 34.16 142 added, 0 removed; done.
2025-Oct-27 16:59:38.736724
#7 34.18 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 34.19 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 34.20 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 34.20 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:59:38.736724
#7 34.21 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:59:38.736724
#7 34.22 Setting up cpp (4:12.2.0-3) ...
2025-Oct-27 16:59:38.736724
#7 34.23 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:59:38.736724
#7 34.24 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:59:38.736724
#7 34.25 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 34.25 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:59:38.736724
#7 34.26 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 34.27 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 34.27 Setting up binutils (2.40-2) ...
2025-Oct-27 16:59:38.736724
#7 34.28 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:59:38.736724
#7 34.29 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 34.30 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:59:38.736724
#7 34.31 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:59:38.736724
#7 34.31 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 34.32 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 34.32 Setting up gcc (4:12.2.0-3) ...
2025-Oct-27 16:59:38.736724
#7 34.34 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:59:38.736724
#7 34.35 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 34.36 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 34.37 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:59:38.736724
#7 35.36 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 35.37 Setting up python3 (3.11.2-1+b1) ...
2025-Oct-27 16:59:38.736724
#7 35.38 running python rtupdate hooks for python3.11...
2025-Oct-27 16:59:38.736724
#7 35.38 running python post-rtupdate hooks for python3.11...
2025-Oct-27 16:59:38.736724
#7 35.50 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 35.51 Setting up g++ (4:12.2.0-3) ...
2025-Oct-27 16:59:38.736724
#7 35.52 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Oct-27 16:59:38.736724
#7 35.52 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:59:38.736724
#7 35.56 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:59:38.736724
#7 35.57 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:59:38.736724
#7 36.38 0 added, 0 removed; done.
2025-Oct-27 16:59:38.736724
#7 36.38 Running hooks in /etc/ca-certificates/update.d...
2025-Oct-27 16:59:38.736724
#7 36.38 done.
2025-Oct-27 16:59:38.736724
#7 DONE 36.6s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#8 [4/9] COPY package*.json ./
2025-Oct-27 16:59:38.736724
#8 DONE 0.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#9 [5/9] COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:59:38.736724
#9 DONE 0.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#10 [6/9] COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:59:38.736724
#10 DONE 0.0s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#11 [7/9] RUN npm ci
2025-Oct-27 16:59:38.736724
#11 22.28
2025-Oct-27 16:59:38.736724
#11 22.28 added 282 packages, and audited 285 packages in 22s
2025-Oct-27 16:59:38.736724
#11 22.28
2025-Oct-27 16:59:38.736724
#11 22.28 34 packages are looking for funding
2025-Oct-27 16:59:38.736724
#11 22.28   run `npm fund` for details
2025-Oct-27 16:59:38.736724
#11 22.28
2025-Oct-27 16:59:38.736724
#11 22.28 2 moderate severity vulnerabilities
2025-Oct-27 16:59:38.736724
#11 22.28
2025-Oct-27 16:59:38.736724
#11 22.28 To address all issues, run:
2025-Oct-27 16:59:38.736724
#11 22.28   npm audit fix
2025-Oct-27 16:59:38.736724
#11 22.28
2025-Oct-27 16:59:38.736724
#11 22.28 Run `npm audit` for details.
2025-Oct-27 16:59:38.736724
#11 22.29 npm notice
2025-Oct-27 16:59:38.736724
#11 22.29 npm notice New major version of npm available! 10.9.4 -> 11.6.2
2025-Oct-27 16:59:38.736724
#11 22.29 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.2
2025-Oct-27 16:59:38.736724
#11 22.29 npm notice To update run: npm install -g npm@11.6.2
2025-Oct-27 16:59:38.736724
#11 22.29 npm notice
2025-Oct-27 16:59:38.736724
#11 DONE 22.8s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#12 [8/9] COPY . .
2025-Oct-27 16:59:38.736724
#12 DONE 0.1s
2025-Oct-27 16:59:38.736724
2025-Oct-27 16:59:38.736724
#13 [9/9] RUN npm run build
2025-Oct-27 16:59:38.736724
#13 0.249
2025-Oct-27 16:59:38.736724
#13 0.249 > renting-management-app@1.0.0 build
2025-Oct-27 16:59:38.736724
#13 0.249 > npm run build:frontend && npm run build:backend
2025-Oct-27 16:59:38.736724
#13 0.249
2025-Oct-27 16:59:38.736724
#13 0.426
2025-Oct-27 16:59:38.736724
#13 0.426 > renting-management-app@1.0.0 build:frontend
2025-Oct-27 16:59:38.736724
#13 0.426 > cd apps/frontend && npm run build
2025-Oct-27 16:59:38.736724
#13 0.426
2025-Oct-27 16:59:38.736724
#13 0.695
2025-Oct-27 16:59:38.736724
#13 0.695 > frontend@0.1.0 build
2025-Oct-27 16:59:38.736724
#13 0.695 > next build --turbopack
2025-Oct-27 16:59:38.736724
#13 0.695
2025-Oct-27 16:59:38.736724
#13 2.003 Attention: Next.js now collects completely anonymous telemetry regarding usage.
2025-Oct-27 16:59:38.736724
#13 2.004 This information is used to shape Next.js' roadmap and prioritize features.
2025-Oct-27 16:59:38.736724
#13 2.004 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
2025-Oct-27 16:59:38.736724
#13 2.004 https://nextjs.org/telemetry
2025-Oct-27 16:59:38.736724
#13 2.004
2025-Oct-27 16:59:38.736724
#13 2.099    ▲ Next.js 15.5.4 (Turbopack)
2025-Oct-27 16:59:38.736724
#13 2.100
2025-Oct-27 16:59:38.736724
#13 2.204    Creating an optimized production build ...
2025-Oct-27 16:59:38.736724
#13 6.104 (node:93) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///app/apps/frontend/postcss.config.js is not specified and it doesn't parse as CommonJS.
2025-Oct-27 16:59:38.736724
#13 6.104 Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
2025-Oct-27 16:59:38.736724
#13 6.104 To eliminate this warning, add "type": "module" to /app/apps/frontend/package.json.
2025-Oct-27 16:59:38.736724
#13 6.104 (Use `node --trace-warnings ...` to show where the warning was created)
2025-Oct-27 16:59:38.736724
#13 19.79  ✓ Finished writing to disk in 27ms
2025-Oct-27 16:59:38.736724
#13 19.81
2025-Oct-27 16:59:38.736724
#13 19.81 > Build error occurred
2025-Oct-27 16:59:38.736724
#13 19.82 [Error: Turbopack build failed with 1 errors:
2025-Oct-27 16:59:38.736724
#13 19.82 ./apps/frontend/src/app/globals.css
2025-Oct-27 16:59:38.736724
#13 19.82 Error evaluating Node.js code
2025-Oct-27 16:59:38.736724
#13 19.82 Error: Cannot find module '@tailwindcss/postcss'
2025-Oct-27 16:59:38.736724
#13 19.82 Require stack:
2025-Oct-27 16:59:38.736724
#13 19.82 - /app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js
2025-Oct-27 16:59:38.736724
#13 19.82 - /app/apps/frontend/.next/build/chunks/[turbopack]_runtime.js
2025-Oct-27 16:59:38.736724
#13 19.82 - /app/apps/frontend/.next/postcss.js
2025-Oct-27 16:59:38.736724
#13 19.82     [at Function._resolveFilename (node:internal/modules/cjs/loader:1383:15)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at defaultResolveImpl (node:internal/modules/cjs/loader:1025:19)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1030:22)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at Function._load (node:internal/modules/cjs/loader:1192:37)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at TracingChannel.traceSync (node:diagnostics_channel:328:14)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at wrapModuleLoad (node:internal/modules/cjs/loader:237:24)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at Module.require (node:internal/modules/cjs/loader:1463:12)]
2025-Oct-27 16:59:38.736724
#13 19.82     [at require (node:internal/modules/helpers:147:16)]
2025-Oct-27 16:59:38.736724
#13 19.82     at turbopack:///[turbopack-node]/transforms/postcss.ts:49:25 [/app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js:160:33]
2025-Oct-27 16:59:38.736724
#13 19.82     [at <anonymous>]
2025-Oct-27 16:59:38.736724
#13 19.82
2025-Oct-27 16:59:38.736724
#13 19.82 ]
2025-Oct-27 16:59:38.736724
#13 25.92 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:59:38.736724
#13 25.92 npm error code 1
2025-Oct-27 16:59:38.736724
#13 25.92 npm error path /app/apps/frontend
2025-Oct-27 16:59:38.736724
#13 25.92 npm error workspace frontend@0.1.0
2025-Oct-27 16:59:38.736724
#13 25.92 npm error location /app/apps/frontend
2025-Oct-27 16:59:38.736724
#13 25.92 npm error command failed
2025-Oct-27 16:59:38.736724
#13 25.92 npm error command sh -c next build --turbopack
2025-Oct-27 16:59:38.736724
#13 ERROR: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:59:38.736724
------
2025-Oct-27 16:59:38.736724
> [9/9] RUN npm run build:
2025-Oct-27 16:59:38.736724
19.82     [at <anonymous>]
2025-Oct-27 16:59:38.736724
19.82
2025-Oct-27 16:59:38.736724
19.82 ]
2025-Oct-27 16:59:38.736724
25.92 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:59:38.736724
25.92 npm error code 1
2025-Oct-27 16:59:38.736724
25.92 npm error path /app/apps/frontend
2025-Oct-27 16:59:38.736724
25.92 npm error workspace frontend@0.1.0
2025-Oct-27 16:59:38.736724
25.92 npm error location /app/apps/frontend
2025-Oct-27 16:59:38.736724
25.92 npm error command failed
2025-Oct-27 16:59:38.736724
25.92 npm error command sh -c next build --turbopack
2025-Oct-27 16:59:38.736724
------
2025-Oct-27 16:59:38.736724
Dockerfile:53
2025-Oct-27 16:59:38.736724
--------------------
2025-Oct-27 16:59:38.736724
51 |     ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-27 16:59:38.736724
52 |
2025-Oct-27 16:59:38.736724
53 | >>> RUN npm run build
2025-Oct-27 16:59:38.736724
54 |
2025-Oct-27 16:59:38.736724
55 |     # Expose port (adjust based on your needs)
2025-Oct-27 16:59:38.736724
--------------------
2025-Oct-27 16:59:38.736724
ERROR: failed to build: failed to solve: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:59:38.736724
exit status 1
2025-Oct-27 16:59:38.753605
Deployment failed. Removing the new version of your application.
2025-Oct-27 16:59:40.489690
Gracefully shutting down build container: usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:59:41.100031
[CMD]: docker stop --time=30 usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:59:41.100031
usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:59:41.546562
[CMD]: docker rm -f usscwcooo40s8w48swk8k4sc
2025-Oct-27 16:59:41.546562
Error response from daemon: No such container: usscwcooo40s8w48swk8k4sc