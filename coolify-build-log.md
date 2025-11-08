2025-Oct-28 15:38:50.094458
Starting deployment of enki-somer/renter:main to localhost.
2025-Oct-28 15:38:50.931005
Preparing container with helper image: ghcr.io/coollabsio/coolify-helper:1.0.11.
2025-Oct-28 15:38:51.375763
[CMD]: docker stop --time=30 y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:38:51.375763
Error response from daemon: No such container: y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:38:51.811243
[CMD]: docker rm -f y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:38:51.811243
Error response from daemon: No such container: y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:38:52.301866
[CMD]: docker run -d --network coolify --name y4sg4kgkowgwk8ocsg0wc4s4  --rm -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/coollabsio/coolify-helper:1.0.11
2025-Oct-28 15:38:52.301866
9661cbab60d48d1858b504b516efd8779136f2ec328390462d679da55e74a0f7
2025-Oct-28 15:38:54.958709
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'GIT_SSH_COMMAND="ssh -o ConnectTimeout=30 -p 22 -o Port=22 -o LogLevel=ERROR -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git ls-remote https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git refs/heads/main'
2025-Oct-28 15:38:54.958709
9f34e00d2ab2f34f59e070a35ea27ade8bb825ca	refs/heads/main
2025-Oct-28 15:38:55.230595
----------------------------------------
2025-Oct-28 15:38:55.244271
Importing enki-somer/renter:main (commit sha HEAD) to /artifacts/y4sg4kgkowgwk8ocsg0wc4s4.
2025-Oct-28 15:38:55.751453
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'git clone --depth=1 --recurse-submodules --shallow-submodules -b 'main' 'https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git' '/artifacts/y4sg4kgkowgwk8ocsg0wc4s4' && cd /artifacts/y4sg4kgkowgwk8ocsg0wc4s4 && if [ -f .gitmodules ]; then git submodule sync && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git submodule update --init --recursive --depth=1; fi && cd /artifacts/y4sg4kgkowgwk8ocsg0wc4s4 && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git lfs pull'
2025-Oct-28 15:38:55.751453
Cloning into '/artifacts/y4sg4kgkowgwk8ocsg0wc4s4'...
2025-Oct-28 15:38:58.196321
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'cd /artifacts/y4sg4kgkowgwk8ocsg0wc4s4 && git log -1 9f34e00d2ab2f34f59e070a35ea27ade8bb825ca --pretty=%B'
2025-Oct-28 15:38:58.196321
Fix ports and routing: decouple PORTs, bind Next.js to 0.0.0.0, proxy /api to backend, use relative API base
2025-Oct-28 15:38:58.720569
Image not found (gk44cooo4skc0sogwsoog0c8:9f34e00d2ab2f34f59e070a35ea27ade8bb825ca). Building new image.
2025-Oct-28 15:39:01.730473
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'cat /artifacts/y4sg4kgkowgwk8ocsg0wc4s4/Dockerfile'
2025-Oct-28 15:39:01.730473
FROM node:22-slim
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Set working directory
2025-Oct-28 15:39:01.730473
WORKDIR /app
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Install dependencies needed for native modules
2025-Oct-28 15:39:01.730473
RUN apt-get update && apt-get install -y \
2025-Oct-28 15:39:01.730473
python3 \
2025-Oct-28 15:39:01.730473
make \
2025-Oct-28 15:39:01.730473
g++ \
2025-Oct-28 15:39:01.730473
&& rm -rf /var/lib/apt/lists/*
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Copy all package files (including workspaces)
2025-Oct-28 15:39:01.730473
COPY package*.json ./
2025-Oct-28 15:39:01.730473
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-28 15:39:01.730473
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Install all dependencies including devDependencies (needed for build)
2025-Oct-28 15:39:01.730473
# Don't set NODE_ENV=production before npm ci, it skips devDependencies
2025-Oct-28 15:39:01.730473
RUN npm ci --include=dev
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Copy application code
2025-Oct-28 15:39:01.730473
COPY . .
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Build the application
2025-Oct-28 15:39:01.730473
ARG NODE_ENV=production
2025-Oct-28 15:39:01.730473
ENV NODE_ENV=$NODE_ENV
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
2025-Oct-28 15:39:01.730473
ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
RUN npm run build
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Make start script executable
2025-Oct-28 15:39:01.730473
RUN chmod +x start.sh
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Expose ports
2025-Oct-28 15:39:01.730473
EXPOSE 3000 5000
2025-Oct-28 15:39:01.730473
2025-Oct-28 15:39:01.730473
# Start both frontend and backend applications
2025-Oct-28 15:39:01.730473
# Frontend: Next.js on port 3000
2025-Oct-28 15:39:01.730473
# Backend: Node.js API on port 5000
2025-Oct-28 15:39:01.730473
CMD ["./start.sh"]
2025-Oct-28 15:39:02.380020
----------------------------------------
2025-Oct-28 15:39:02.390212
⚠️ Build-time environment variable warning: NODE_ENV=production
2025-Oct-28 15:39:02.399067
Affects: Node.js/npm/yarn/bun/pnpm
2025-Oct-28 15:39:02.408553
Issue: Skips devDependencies installation which are often required for building (webpack, typescript, etc.)
2025-Oct-28 15:39:02.419498
Recommendation: Uncheck "Available at Buildtime" or use "development" during build
2025-Oct-28 15:39:02.431242
2025-Oct-28 15:39:02.441633
💡 Tips to resolve build issues:
2025-Oct-28 15:39:02.451166
1. Set these variables as "Runtime only" in the environment variables settings
2025-Oct-28 15:39:02.462093
2. Use different values for build-time (e.g., NODE_ENV=development for build)
2025-Oct-28 15:39:02.473055
3. Consider using multi-stage Docker builds to separate build and runtime environments
2025-Oct-28 15:39:02.968255
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'cat /artifacts/y4sg4kgkowgwk8ocsg0wc4s4/Dockerfile'
2025-Oct-28 15:39:02.968255
FROM node:22-slim
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Set working directory
2025-Oct-28 15:39:02.968255
WORKDIR /app
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Install dependencies needed for native modules
2025-Oct-28 15:39:02.968255
RUN apt-get update && apt-get install -y \
2025-Oct-28 15:39:02.968255
python3 \
2025-Oct-28 15:39:02.968255
make \
2025-Oct-28 15:39:02.968255
g++ \
2025-Oct-28 15:39:02.968255
&& rm -rf /var/lib/apt/lists/*
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Copy all package files (including workspaces)
2025-Oct-28 15:39:02.968255
COPY package*.json ./
2025-Oct-28 15:39:02.968255
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-28 15:39:02.968255
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Install all dependencies including devDependencies (needed for build)
2025-Oct-28 15:39:02.968255
# Don't set NODE_ENV=production before npm ci, it skips devDependencies
2025-Oct-28 15:39:02.968255
RUN npm ci --include=dev
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Copy application code
2025-Oct-28 15:39:02.968255
COPY . .
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Build the application
2025-Oct-28 15:39:02.968255
ARG NODE_ENV=production
2025-Oct-28 15:39:02.968255
ENV NODE_ENV=$NODE_ENV
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
2025-Oct-28 15:39:02.968255
ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
RUN npm run build
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Make start script executable
2025-Oct-28 15:39:02.968255
RUN chmod +x start.sh
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Expose ports
2025-Oct-28 15:39:02.968255
EXPOSE 3000 5000
2025-Oct-28 15:39:02.968255
2025-Oct-28 15:39:02.968255
# Start both frontend and backend applications
2025-Oct-28 15:39:02.968255
# Frontend: Next.js on port 3000
2025-Oct-28 15:39:02.968255
# Backend: Node.js API on port 5000
2025-Oct-28 15:39:02.968255
CMD ["./start.sh"]
2025-Oct-28 15:39:03.652129
----------------------------------------
2025-Oct-28 15:39:03.662115
Building docker image started.
2025-Oct-28 15:39:03.672699
To check the current progress, click on Show Debug Logs.
2025-Oct-28 15:39:04.706009
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'cat /artifacts/build.sh'
2025-Oct-28 15:39:04.706009
docker build  --add-host coolify:10.0.1.5 --add-host coolify-db:10.0.1.2 --add-host coolify-realtime:10.0.1.3 --add-host coolify-redis:10.0.1.4 --network host -f /artifacts/y4sg4kgkowgwk8ocsg0wc4s4/Dockerfile --build-arg SOURCE_COMMIT='9f34e00d2ab2f34f59e070a35ea27ade8bb825ca' --build-arg DATABASE_URL='postgresql://salah:enki@localhost:5432/renterdb' --build-arg DB_HOST='localhost' --build-arg DB_NAME='renterdb' --build-arg DB_PASSWORD='enki' --build-arg DB_PORT='5432' --build-arg DB_USER='salah' --build-arg FRONTEND_URL='http://localhost:3000' --build-arg JWT_EXPIRES_IN='7d' --build-arg JWT_SECRET='your-super-secret-jwt-key-here' --build-arg NODE_ENV='production' --build-arg PORT='5000' --build-arg RATE_LIMIT_MAX_REQUESTS='100' --build-arg RATE_LIMIT_WINDOW_MS='900000' --build-arg WHATSAPP_API_TOKEN='' --build-arg WHATSAPP_PHONE_NUMBER_ID='' --build-arg COOLIFY_URL='https://admin.almalakya.sbs' --build-arg COOLIFY_FQDN='admin.almalakya.sbs' --build-arg COOLIFY_BRANCH='main' --build-arg COOLIFY_RESOURCE_UUID='gk44cooo4skc0sogwsoog0c8' --build-arg COOLIFY_CONTAINER_NAME='gk44cooo4skc0sogwsoog0c8-153848435198' --build-arg COOLIFY_BUILD_SECRETS_HASH=4a8121863abfcb95da73eec964f58e41bab5941ea26167b33392c70e33b258c6 --build-arg 'COOLIFY_URL=https://admin.almalakya.sbs' --build-arg 'COOLIFY_FQDN=admin.almalakya.sbs' --build-arg 'COOLIFY_BRANCH=main' --build-arg 'COOLIFY_RESOURCE_UUID=gk44cooo4skc0sogwsoog0c8' --build-arg 'COOLIFY_CONTAINER_NAME=gk44cooo4skc0sogwsoog0c8-153848435198' --progress plain -t gk44cooo4skc0sogwsoog0c8:9f34e00d2ab2f34f59e070a35ea27ade8bb825ca /artifacts/y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:39:05.577859
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'bash /artifacts/build.sh'
2025-Oct-28 15:39:05.577859
#0 building with "default" instance using docker driver
2025-Oct-28 15:39:05.577859
2025-Oct-28 15:39:05.577859
#1 [internal] load build definition from Dockerfile
2025-Oct-28 15:39:05.582039
#1 transferring dockerfile: 1.87kB done
2025-Oct-28 15:39:05.582039
#1 DONE 0.0s
2025-Oct-28 15:39:05.582039
2025-Oct-28 15:39:05.582039
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Oct-28 15:39:07.434406
#2 DONE 2.0s
2025-Oct-28 15:39:07.538160
#3 [internal] load .dockerignore
2025-Oct-28 15:39:07.538160
#3 transferring context: 163B done
2025-Oct-28 15:39:07.538160
#3 DONE 0.0s
2025-Oct-28 15:39:07.538160
2025-Oct-28 15:39:07.538160
#4 [internal] load build context
2025-Oct-28 15:39:07.538160
#4 transferring context: 2.18MB 0.1s done
2025-Oct-28 15:39:07.538160
#4 DONE 0.1s
2025-Oct-28 15:39:07.538160
2025-Oct-28 15:39:07.538160
#5 [ 1/10] FROM docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b
2025-Oct-28 15:39:07.538160
#5 resolve docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b done
2025-Oct-28 15:39:07.538160
#5 sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b 6.49kB / 6.49kB done
2025-Oct-28 15:39:07.538160
#5 sha256:d932545dbe5f4ebee80c8027d5e09037c57582e5d1ea6726def3a54b7565cf8e 1.93kB / 1.93kB done
2025-Oct-28 15:39:07.538160
#5 sha256:77c3f2e56f6594afe199a9decc36d971816845e90652bb9e167dfbfe61aec3e9 6.79kB / 6.79kB done
2025-Oct-28 15:39:07.751519
#5 DONE 0.1s
2025-Oct-28 15:39:07.751519
2025-Oct-28 15:39:07.751519
#6 [ 2/10] WORKDIR /app
2025-Oct-28 15:39:07.751519
#6 DONE 0.1s
2025-Oct-28 15:39:07.751519
2025-Oct-28 15:39:07.751519
#7 [ 3/10] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Oct-28 15:39:11.576692
#7 3.976 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Oct-28 15:39:11.724338
#7 3.998 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Oct-28 15:39:11.724338
#7 3.998 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Oct-28 15:39:11.724338
#7 4.124 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Oct-28 15:39:11.834900
#7 4.234 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Oct-28 15:39:11.937072
#7 4.336 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [284 kB]
2025-Oct-28 15:39:13.210156
#7 5.610 Fetched 9337 kB in 5s (1703 kB/s)
2025-Oct-28 15:39:13.210156
#7 5.610 Reading package lists...
2025-Oct-28 15:39:14.053181
2025-Oct-28 15:39:14.241124
#7 6.489 Reading package lists...
2025-Oct-28 15:39:14.905066
2025-Oct-28 15:39:15.087571
#7 7.336 Building dependency tree...
2025-Oct-28 15:39:15.191272
#7 7.590 Reading state information...
2025-Oct-28 15:39:15.576016
#7 7.974 The following additional packages will be installed:
2025-Oct-28 15:39:15.576016
#7 7.974   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-28 15:39:15.733325
#7 7.974   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Oct-28 15:39:15.733325
#7 7.974   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Oct-28 15:39:15.733325
#7 7.975   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Oct-28 15:39:15.733325
#7 7.975   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Oct-28 15:39:15.733325
#7 7.975   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Oct-28 15:39:15.733325
#7 7.975   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Oct-28 15:39:15.733325
#7 7.975   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Oct-28 15:39:15.733325
#7 7.975   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Oct-28 15:39:15.733325
#7 7.975   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Oct-28 15:39:15.733325
#7 7.976   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Oct-28 15:39:15.733325
#7 7.976   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Oct-28 15:39:15.733325
#7 7.976   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Oct-28 15:39:15.733325
#7 7.976   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Oct-28 15:39:15.733325
#7 7.977   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Oct-28 15:39:15.733325
#7 7.977   rpcsvc-proto
2025-Oct-28 15:39:15.733325
#7 7.980 Suggested packages:
2025-Oct-28 15:39:15.733325
#7 7.980   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Oct-28 15:39:15.733325
#7 7.980   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Oct-28 15:39:15.733325
#7 7.980   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Oct-28 15:39:15.733325
#7 7.980   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Oct-28 15:39:15.733325
#7 7.980   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Oct-28 15:39:16.289510
#7 8.689 The following NEW packages will be installed:
2025-Oct-28 15:39:16.442961
#7 8.689   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-28 15:39:16.442961
#7 8.689   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Oct-28 15:39:16.442961
#7 8.689   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Oct-28 15:39:16.442961
#7 8.689   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Oct-28 15:39:16.442961
#7 8.689   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Oct-28 15:39:16.442961
#7 8.689   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Oct-28 15:39:16.442961
#7 8.690   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Oct-28 15:39:16.442961
#7 8.690   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Oct-28 15:39:16.442961
#7 8.690   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Oct-28 15:39:16.442961
#7 8.690   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Oct-28 15:39:16.442961
#7 8.690   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Oct-28 15:39:16.442961
#7 8.692   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Oct-28 15:39:16.442961
#7 8.692   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Oct-28 15:39:16.442961
#7 8.692   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Oct-28 15:39:16.442961
#7 8.692   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Oct-28 15:39:16.442961
#7 8.692   python3.11-minimal readline-common rpcsvc-proto
2025-Oct-28 15:39:22.457464
#7 14.86 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Oct-28 15:39:22.457464
#7 14.86 Need to get 91.3 MB of archives.
2025-Oct-28 15:39:22.457464
#7 14.86 After this operation, 354 MB of additional disk space will be used.
2025-Oct-28 15:39:22.457464
#7 14.86 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Oct-28 15:39:22.570210
#7 14.90 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Oct-28 15:39:22.570210
#7 14.91 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Oct-28 15:39:22.570210
#7 14.91 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Oct-28 15:39:22.570210
#7 14.93 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-28 15:39:22.570210
#7 14.94 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Oct-28 15:39:22.570210
#7 14.97 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Oct-28 15:39:22.673405
#7 14.97 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Oct-28 15:39:22.673405
#7 14.99 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Oct-28 15:39:22.673405
#7 15.01 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Oct-28 15:39:22.673405
#7 15.03 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Oct-28 15:39:22.673405
#7 15.05 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Oct-28 15:39:22.673405
#7 15.05 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Oct-28 15:39:22.673405
#7 15.06 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Oct-28 15:39:22.673405
#7 15.06 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Oct-28 15:39:22.673405
#7 15.07 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Oct-28 15:39:22.673405
#7 15.07 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Oct-28 15:39:22.779338
#7 15.08 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Oct-28 15:39:22.779338
#7 15.09 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Oct-28 15:39:22.779338
#7 15.11 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Oct-28 15:39:22.779338
#7 15.13 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Oct-28 15:39:22.779338
#7 15.14 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-28 15:39:22.779338
#7 15.18 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Oct-28 15:39:22.890948
#7 15.20 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Oct-28 15:39:22.890948
#7 15.20 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Oct-28 15:39:22.890948
#7 15.20 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Oct-28 15:39:22.890948
#7 15.22 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Oct-28 15:39:22.890948
#7 15.24 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Oct-28 15:39:22.890948
#7 15.25 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Oct-28 15:39:22.890948
#7 15.25 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Oct-28 15:39:22.890948
#7 15.25 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Oct-28 15:39:22.890948
#7 15.26 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Oct-28 15:39:22.890948
#7 15.26 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Oct-28 15:39:22.890948
#7 15.29 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Oct-28 15:39:23.019908
#7 15.29 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Oct-28 15:39:23.019908
#7 15.30 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Oct-28 15:39:23.019908
#7 15.31 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Oct-28 15:39:23.019908
#7 15.31 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Oct-28 15:39:23.019908
#7 15.42 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Oct-28 15:39:23.219298
#7 15.42 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Oct-28 15:39:23.219298
#7 15.43 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Oct-28 15:39:23.219298
#7 15.43 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Oct-28 15:39:23.219298
#7 15.44 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Oct-28 15:39:23.219298
#7 15.44 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Oct-28 15:39:23.219298
#7 15.44 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Oct-28 15:39:23.219298
#7 15.44 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Oct-28 15:39:23.219298
#7 15.46 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Oct-28 15:39:23.219298
#7 15.47 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Oct-28 15:39:23.440622
#7 15.84 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Oct-28 15:39:23.591227
#7 15.89 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Oct-28 15:39:23.591227
#7 15.91 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Oct-28 15:39:23.591227
#7 15.99 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Oct-28 15:39:23.775413
#7 16.17 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Oct-28 15:39:23.980657
#7 16.18 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Oct-28 15:39:23.980657
#7 16.18 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.153-1 [2192 kB]
2025-Oct-28 15:39:23.980657
#7 16.19 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Oct-28 15:39:23.980657
#7 16.19 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Oct-28 15:39:23.980657
#7 16.19 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Oct-28 15:39:23.980657
#7 16.19 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Oct-28 15:39:23.980657
#7 16.20 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Oct-28 15:39:23.980657
#7 16.21 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Oct-28 15:39:23.980657
#7 16.23 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Oct-28 15:39:24.246498
#7 16.65 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Oct-28 15:39:24.246498
#7 16.65 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Oct-28 15:39:24.351200
#7 16.68 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Oct-28 15:39:24.351200
#7 16.70 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Oct-28 15:39:24.351200
#7 16.71 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Oct-28 15:39:24.351200
#7 16.71 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Oct-28 15:39:24.351200
#7 16.72 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Oct-28 15:39:24.351200
#7 16.75 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Oct-28 15:39:24.475097
#7 16.75 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Oct-28 15:39:24.475097
#7 16.76 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Oct-28 15:39:24.475097
#7 16.76 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Oct-28 15:39:24.475097
#7 16.76 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Oct-28 15:39:24.475097
#7 16.76 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Oct-28 15:39:24.475097
#7 16.76 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Oct-28 15:39:24.475097
#7 16.77 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Oct-28 15:39:24.475097
#7 16.77 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Oct-28 15:39:24.475097
#7 16.77 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Oct-28 15:39:24.475097
#7 16.77 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Oct-28 15:39:24.475097
#7 16.79 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Oct-28 15:39:24.475097
#7 16.79 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Oct-28 15:39:24.475097
#7 16.79 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Oct-28 15:39:24.475097
#7 16.81 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Oct-28 15:39:24.475097
#7 16.81 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Oct-28 15:39:24.475097
#7 16.82 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Oct-28 15:39:24.475097
#7 16.84 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Oct-28 15:39:24.475097
#7 16.84 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Oct-28 15:39:24.475097
#7 16.84 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Oct-28 15:39:24.475097
#7 16.85 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Oct-28 15:39:24.475097
#7 16.87 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Oct-28 15:39:24.647380
#7 16.88 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Oct-28 15:39:24.647380
#7 16.88 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Oct-28 15:39:24.647380
#7 16.88 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Oct-28 15:39:24.647380
#7 16.88 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Oct-28 15:39:24.647380
#7 16.88 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Oct-28 15:39:24.647380
#7 16.90 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Oct-28 15:39:24.786787
#7 17.19 debconf: delaying package configuration, since apt-utils is not installed
2025-Oct-28 15:39:24.887169
#7 17.24 Fetched 91.3 MB in 8s (11.1 MB/s)
2025-Oct-28 15:39:24.887169
#7 17.28 Selecting previously unselected package libssl3:amd64.
2025-Oct-28 15:39:24.887169
#7 17.28 (Reading database ... 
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
2025-Oct-28 15:39:25.045316
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6095 files and directories currently installed.)
2025-Oct-28 15:39:25.045316
#7 17.29 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-28 15:39:25.045316
#7 17.29 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-28 15:39:25.104098
#7 17.50 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Oct-28 15:39:25.225483
#7 17.51 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-28 15:39:25.225483
#7 17.51 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:25.225483
#7 17.62 Selecting previously unselected package libexpat1:amd64.
2025-Oct-28 15:39:25.431900
#7 17.63 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Oct-28 15:39:25.431900
#7 17.63 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-28 15:39:25.431900
#7 17.67 Selecting previously unselected package python3.11-minimal.
2025-Oct-28 15:39:25.431900
#7 17.67 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-28 15:39:25.431900
#7 17.68 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:25.530303
#7 17.93 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-28 15:39:25.704012
#7 17.94 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:25.704012
#7 17.95 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-28 15:39:25.704012
#7 17.95 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:26.525295
#7 18.92 Selecting previously unselected package python3-minimal.
2025-Oct-28 15:39:26.525295
#7 18.92 (Reading database ...
2025-Oct-28 15:39:26.625972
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
2025-Oct-28 15:39:26.625972
#7 18.94 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Oct-28 15:39:26.625972
#7 18.94 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Oct-28 15:39:26.625972
#7 18.98 Selecting previously unselected package media-types.
2025-Oct-28 15:39:26.625972
#7 18.98 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Oct-28 15:39:26.625972
#7 18.99 Unpacking media-types (10.0.0) ...
2025-Oct-28 15:39:26.625972
#7 19.03 Selecting previously unselected package libncursesw6:amd64.
2025-Oct-28 15:39:26.760202
#7 19.03 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Oct-28 15:39:26.760202
#7 19.03 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Oct-28 15:39:26.760202
#7 19.08 Selecting previously unselected package libkrb5support0:amd64.
2025-Oct-28 15:39:26.760202
#7 19.08 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-28 15:39:26.760202
#7 19.08 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:26.760202
#7 19.12 Selecting previously unselected package libk5crypto3:amd64.
2025-Oct-28 15:39:26.760202
#7 19.12 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-28 15:39:26.760202
#7 19.12 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:26.760202
#7 19.16 Selecting previously unselected package libkeyutils1:amd64.
2025-Oct-28 15:39:26.878950
#7 19.16 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Oct-28 15:39:26.878950
#7 19.16 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-28 15:39:26.878950
#7 19.19 Selecting previously unselected package libkrb5-3:amd64.
2025-Oct-28 15:39:26.878950
#7 19.19 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-28 15:39:26.878950
#7 19.20 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:26.878950
#7 19.28 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Oct-28 15:39:26.998820
#7 19.28 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-28 15:39:26.998820
#7 19.28 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:26.998820
#7 19.33 Selecting previously unselected package libtirpc-common.
2025-Oct-28 15:39:26.998820
#7 19.33 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Oct-28 15:39:26.998820
#7 19.33 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Oct-28 15:39:26.998820
#7 19.36 Selecting previously unselected package libtirpc3:amd64.
2025-Oct-28 15:39:26.998820
#7 19.36 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Oct-28 15:39:26.998820
#7 19.36 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-28 15:39:26.998820
#7 19.40 Selecting previously unselected package libnsl2:amd64.
2025-Oct-28 15:39:27.142088
#7 19.40 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Oct-28 15:39:27.142088
#7 19.40 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Oct-28 15:39:27.142088
#7 19.43 Selecting previously unselected package readline-common.
2025-Oct-28 15:39:27.142088
#7 19.44 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Oct-28 15:39:27.142088
#7 19.44 Unpacking readline-common (8.2-1.3) ...
2025-Oct-28 15:39:27.142088
#7 19.49 Selecting previously unselected package libreadline8:amd64.
2025-Oct-28 15:39:27.142088
#7 19.49 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Oct-28 15:39:27.142088
#7 19.49 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Oct-28 15:39:27.142088
#7 19.54 Selecting previously unselected package libsqlite3-0:amd64.
2025-Oct-28 15:39:27.387433
#7 19.54 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Oct-28 15:39:27.387433
#7 19.55 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-28 15:39:27.387433
#7 19.63 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Oct-28 15:39:27.387433
#7 19.63 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-28 15:39:27.387433
#7 19.64 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:27.469923
#7 19.87 Selecting previously unselected package python3.11.
2025-Oct-28 15:39:27.707394
#7 19.87 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-28 15:39:27.707394
#7 19.87 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:27.707394
#7 19.92 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Oct-28 15:39:27.707394
#7 19.92 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Oct-28 15:39:27.707394
#7 19.92 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-28 15:39:27.707394
#7 19.96 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Oct-28 15:39:27.814653
#7 20.21 Selecting previously unselected package python3.
2025-Oct-28 15:39:27.814653
#7 20.21 (Reading database ...
2025-Oct-28 15:39:28.012736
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
2025-Oct-28 15:39:28.012736
#7 20.22 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Oct-28 15:39:28.012736
#7 20.23 Unpacking python3 (3.11.2-1+b1) ...
2025-Oct-28 15:39:28.012736
#7 20.26 Selecting previously unselected package openssl.
2025-Oct-28 15:39:28.012736
#7 20.26 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-28 15:39:28.012736
#7 20.26 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Oct-28 15:39:28.017886
#7 20.42 Selecting previously unselected package ca-certificates.
2025-Oct-28 15:39:28.253554
#7 20.42 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Oct-28 15:39:28.253554
#7 20.42 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Oct-28 15:39:28.253554
#7 20.48 Selecting previously unselected package krb5-locales.
2025-Oct-28 15:39:28.253554
#7 20.48 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Oct-28 15:39:28.253554
#7 20.48 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:28.253554
#7 20.51 Selecting previously unselected package manpages.
2025-Oct-28 15:39:28.253554
#7 20.51 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Oct-28 15:39:28.253554
#7 20.51 Unpacking manpages (6.03-2) ...
2025-Oct-28 15:39:28.253554
#7 20.65 Selecting previously unselected package binutils-common:amd64.
2025-Oct-28 15:39:28.408134
#7 20.65 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Oct-28 15:39:28.408134
#7 20.66 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Oct-28 15:39:28.545920
#7 20.95 Selecting previously unselected package libbinutils:amd64.
2025-Oct-28 15:39:28.649036
#7 20.95 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Oct-28 15:39:28.649036
#7 20.95 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Oct-28 15:39:28.649036
#7 21.05 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Oct-28 15:39:28.749420
#7 21.05 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Oct-28 15:39:28.749420
#7 21.05 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-28 15:39:28.749420
#7 21.10 Selecting previously unselected package libctf0:amd64.
2025-Oct-28 15:39:28.749420
#7 21.10 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Oct-28 15:39:28.749420
#7 21.10 Unpacking libctf0:amd64 (2.40-2) ...
2025-Oct-28 15:39:28.749420
#7 21.14 Selecting previously unselected package libgprofng0:amd64.
2025-Oct-28 15:39:28.749420
#7 21.15 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Oct-28 15:39:28.749420
#7 21.15 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Oct-28 15:39:28.886002
#7 21.29 Selecting previously unselected package libjansson4:amd64.
2025-Oct-28 15:39:29.072262
#7 21.29 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Oct-28 15:39:29.072262
#7 21.29 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Oct-28 15:39:29.072262
#7 21.32 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Oct-28 15:39:29.072262
#7 21.32 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Oct-28 15:39:29.072262
#7 21.32 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-28 15:39:29.221275
#7 21.62 Selecting previously unselected package binutils.
2025-Oct-28 15:39:29.363198
#7 21.62 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Oct-28 15:39:29.363198
#7 21.63 Unpacking binutils (2.40-2) ...
2025-Oct-28 15:39:29.363198
#7 21.67 Selecting previously unselected package libisl23:amd64.
2025-Oct-28 15:39:29.363198
#7 21.67 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Oct-28 15:39:29.363198
#7 21.67 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Oct-28 15:39:29.363198
#7 21.76 Selecting previously unselected package libmpfr6:amd64.
2025-Oct-28 15:39:29.475886
#7 21.76 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Oct-28 15:39:29.475886
#7 21.77 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-28 15:39:29.475886
#7 21.84 Selecting previously unselected package libmpc3:amd64.
2025-Oct-28 15:39:29.475886
#7 21.84 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Oct-28 15:39:29.475886
#7 21.84 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Oct-28 15:39:29.475886
#7 21.88 Selecting previously unselected package cpp-12.
2025-Oct-28 15:39:29.631463
#7 21.88 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:29.631463
#7 21.88 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:30.354924
#7 22.75 Selecting previously unselected package cpp.
2025-Oct-28 15:39:30.539823
#7 22.76 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Oct-28 15:39:30.539823
#7 22.76 Unpacking cpp (4:12.2.0-3) ...
2025-Oct-28 15:39:30.539823
#7 22.78 Selecting previously unselected package fonts-dejavu-core.
2025-Oct-28 15:39:30.539823
#7 22.79 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Oct-28 15:39:30.539823
#7 22.79 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Oct-28 15:39:30.545218
#7 22.94 Selecting previously unselected package fontconfig-config.
2025-Oct-28 15:39:30.692613
#7 22.94 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Oct-28 15:39:30.705323
#7 23.11 Unpacking fontconfig-config (2.14.1-4) ...
2025-Oct-28 15:39:30.837121
#7 23.16 Selecting previously unselected package libcc1-0:amd64.
2025-Oct-28 15:39:30.837121
#7 23.16 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:30.837121
#7 23.16 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:30.837121
#7 23.19 Selecting previously unselected package libgomp1:amd64.
2025-Oct-28 15:39:30.837121
#7 23.20 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:30.837121
#7 23.20 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:30.837121
#7 23.24 Selecting previously unselected package libitm1:amd64.
2025-Oct-28 15:39:31.059073
#7 23.24 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.059073
#7 23.24 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.059073
#7 23.27 Selecting previously unselected package libatomic1:amd64.
2025-Oct-28 15:39:31.059073
#7 23.27 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.059073
#7 23.28 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.059073
#7 23.30 Selecting previously unselected package libasan8:amd64.
2025-Oct-28 15:39:31.059073
#7 23.31 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.059073
#7 23.31 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.160170
#7 23.56 Selecting previously unselected package liblsan0:amd64.
2025-Oct-28 15:39:31.286168
#7 23.56 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.286168
#7 23.56 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.286168
#7 23.69 Selecting previously unselected package libtsan2:amd64.
2025-Oct-28 15:39:31.440572
#7 23.69 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.440572
#7 23.69 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.557530
#7 23.96 Selecting previously unselected package libubsan1:amd64.
2025-Oct-28 15:39:31.687160
#7 23.96 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.687160
#7 23.96 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.687160
#7 24.09 Selecting previously unselected package libquadmath0:amd64.
2025-Oct-28 15:39:31.892808
#7 24.09 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.892808
#7 24.09 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.892808
#7 24.14 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Oct-28 15:39:31.892808
#7 24.14 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:31.892808
#7 24.14 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:31.993274
#7 24.39 Selecting previously unselected package gcc-12.
2025-Oct-28 15:39:32.156376
#7 24.40 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:32.156376
#7 24.40 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:33.107184
#7 25.51 Selecting previously unselected package gcc.
2025-Oct-28 15:39:33.345170
#7 25.51 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Oct-28 15:39:33.345170
#7 25.51 Unpacking gcc (4:12.2.0-3) ...
2025-Oct-28 15:39:33.345170
#7 25.54 Selecting previously unselected package libc-dev-bin.
2025-Oct-28 15:39:33.345170
#7 25.54 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Oct-28 15:39:33.345170
#7 25.55 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-28 15:39:33.345170
#7 25.59 Selecting previously unselected package linux-libc-dev:amd64.
2025-Oct-28 15:39:33.345170
#7 25.59 Preparing to unpack .../33-linux-libc-dev_6.1.153-1_amd64.deb ...
2025-Oct-28 15:39:33.345170
#7 25.59 Unpacking linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-28 15:39:33.410673
#7 25.81 Selecting previously unselected package libcrypt-dev:amd64.
2025-Oct-28 15:39:33.512406
#7 25.81 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Oct-28 15:39:33.512406
#7 25.82 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-28 15:39:33.512406
#7 25.86 Selecting previously unselected package libtirpc-dev:amd64.
2025-Oct-28 15:39:33.512406
#7 25.86 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Oct-28 15:39:33.512406
#7 25.86 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-28 15:39:33.512406
#7 25.91 Selecting previously unselected package libnsl-dev:amd64.
2025-Oct-28 15:39:33.512406
#7 25.91 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Oct-28 15:39:33.753577
#7 25.92 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-28 15:39:33.753577
#7 25.95 Selecting previously unselected package rpcsvc-proto.
2025-Oct-28 15:39:33.762040
#7 25.95 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Oct-28 15:39:33.762040
#7 25.95 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Oct-28 15:39:33.762040
#7 26.00 Selecting previously unselected package libc6-dev:amd64.
2025-Oct-28 15:39:33.762040
#7 26.00 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Oct-28 15:39:33.762040
#7 26.00 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-28 15:39:33.864067
#7 26.26 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Oct-28 15:39:34.020353
#7 26.27 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:34.020353
#7 26.27 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:34.159251
#7 26.56 Selecting previously unselected package g++-12.
2025-Oct-28 15:39:34.318702
#7 26.56 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-28 15:39:34.318702
#7 26.57 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:35.039679
#7 27.44 Selecting previously unselected package g++.
2025-Oct-28 15:39:35.176057
#7 27.44 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Oct-28 15:39:35.176057
#7 27.44 Unpacking g++ (4:12.2.0-3) ...
2025-Oct-28 15:39:35.176057
#7 27.47 Selecting previously unselected package libabsl20220623:amd64.
2025-Oct-28 15:39:35.176057
#7 27.48 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Oct-28 15:39:35.176057
#7 27.48 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-28 15:39:35.176057
#7 27.58 Selecting previously unselected package libaom3:amd64.
2025-Oct-28 15:39:35.334170
#7 27.58 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Oct-28 15:39:35.334170
#7 27.58 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-28 15:39:35.406700
#7 27.81 Selecting previously unselected package libdav1d6:amd64.
2025-Oct-28 15:39:35.507764
#7 27.81 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Oct-28 15:39:35.507764
#7 27.82 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-28 15:39:35.507764
#7 27.90 Selecting previously unselected package libgav1-1:amd64.
2025-Oct-28 15:39:35.507764
#7 27.90 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Oct-28 15:39:35.507764
#7 27.91 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-28 15:39:35.692694
#7 27.97 Selecting previously unselected package librav1e0:amd64.
2025-Oct-28 15:39:35.692694
#7 27.98 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Oct-28 15:39:35.692694
#7 27.98 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Oct-28 15:39:35.692694
#7 28.09 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Oct-28 15:39:35.850749
#7 28.10 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Oct-28 15:39:35.850749
#7 28.10 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-28 15:39:35.945910
#7 28.35 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Oct-28 15:39:36.051457
#7 28.35 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Oct-28 15:39:36.051457
#7 28.35 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-28 15:39:36.051457
#7 28.40 Selecting previously unselected package libyuv0:amd64.
2025-Oct-28 15:39:36.051457
#7 28.40 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Oct-28 15:39:36.051457
#7 28.40 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-28 15:39:36.051457
#7 28.45 Selecting previously unselected package libavif15:amd64.
2025-Oct-28 15:39:36.168073
#7 28.45 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Oct-28 15:39:36.168073
#7 28.46 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-28 15:39:36.168073
#7 28.50 Selecting previously unselected package libbrotli1:amd64.
2025-Oct-28 15:39:36.168073
#7 28.50 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Oct-28 15:39:36.168073
#7 28.51 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-28 15:39:36.168073
#7 28.57 Selecting previously unselected package libbsd0:amd64.
2025-Oct-28 15:39:36.283885
#7 28.57 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Oct-28 15:39:36.283885
#7 28.57 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Oct-28 15:39:36.283885
#7 28.61 Selecting previously unselected package libpng16-16:amd64.
2025-Oct-28 15:39:36.283885
#7 28.62 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Oct-28 15:39:36.283885
#7 28.62 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-28 15:39:36.283885
#7 28.68 Selecting previously unselected package libfreetype6:amd64.
2025-Oct-28 15:39:36.384592
#7 28.69 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Oct-28 15:39:36.384592
#7 28.69 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-28 15:39:36.384592
#7 28.78 Selecting previously unselected package libfontconfig1:amd64.
2025-Oct-28 15:39:36.384592
#7 28.78 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Oct-28 15:39:36.384592
#7 28.78 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-28 15:39:36.486948
#7 28.84 Selecting previously unselected package libde265-0:amd64.
2025-Oct-28 15:39:36.492914
#7 28.84 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Oct-28 15:39:36.492914
#7 28.84 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-28 15:39:36.492914
#7 28.89 Selecting previously unselected package libnuma1:amd64.
2025-Oct-28 15:39:36.681690
#7 28.89 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Oct-28 15:39:36.681690
#7 28.89 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Oct-28 15:39:36.681690
#7 28.92 Selecting previously unselected package libx265-199:amd64.
2025-Oct-28 15:39:36.681690
#7 28.93 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Oct-28 15:39:36.681690
#7 28.93 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-28 15:39:36.721156
#7 29.12 Selecting previously unselected package libheif1:amd64.
2025-Oct-28 15:39:36.826726
#7 29.12 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Oct-28 15:39:36.826726
#7 29.13 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-28 15:39:36.826726
#7 29.18 Selecting previously unselected package libdeflate0:amd64.
2025-Oct-28 15:39:36.826726
#7 29.18 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Oct-28 15:39:36.826726
#7 29.19 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Oct-28 15:39:36.826726
#7 29.23 Selecting previously unselected package libjbig0:amd64.
2025-Oct-28 15:39:36.985968
#7 29.23 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Oct-28 15:39:36.985968
#7 29.23 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Oct-28 15:39:36.985968
#7 29.26 Selecting previously unselected package liblerc4:amd64.
2025-Oct-28 15:39:36.985968
#7 29.27 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Oct-28 15:39:36.985968
#7 29.27 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-28 15:39:36.985968
#7 29.32 Selecting previously unselected package libwebp7:amd64.
2025-Oct-28 15:39:36.985968
#7 29.32 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Oct-28 15:39:36.985968
#7 29.32 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-28 15:39:36.985968
#7 29.39 Selecting previously unselected package libtiff6:amd64.
2025-Oct-28 15:39:37.107826
#7 29.39 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Oct-28 15:39:37.107826
#7 29.39 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-28 15:39:37.107826
#7 29.44 Selecting previously unselected package libxau6:amd64.
2025-Oct-28 15:39:37.107826
#7 29.44 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Oct-28 15:39:37.107826
#7 29.44 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-28 15:39:37.107826
#7 29.47 Selecting previously unselected package libxdmcp6:amd64.
2025-Oct-28 15:39:37.107826
#7 29.47 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Oct-28 15:39:37.107826
#7 29.48 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-28 15:39:37.107826
#7 29.51 Selecting previously unselected package libxcb1:amd64.
2025-Oct-28 15:39:37.234694
#7 29.51 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Oct-28 15:39:37.234694
#7 29.51 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Oct-28 15:39:37.234694
#7 29.55 Selecting previously unselected package libx11-data.
2025-Oct-28 15:39:37.234694
#7 29.55 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Oct-28 15:39:37.234694
#7 29.56 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-28 15:39:37.234694
#7 29.63 Selecting previously unselected package libx11-6:amd64.
2025-Oct-28 15:39:37.335991
#7 29.64 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Oct-28 15:39:37.335991
#7 29.64 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-28 15:39:37.335991
#7 29.74 Selecting previously unselected package libxpm4:amd64.
2025-Oct-28 15:39:37.437930
#7 29.74 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Oct-28 15:39:37.437930
#7 29.74 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-28 15:39:37.437930
#7 29.78 Selecting previously unselected package libgd3:amd64.
2025-Oct-28 15:39:37.437930
#7 29.78 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Oct-28 15:39:37.437930
#7 29.78 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Oct-28 15:39:37.437930
#7 29.83 Selecting previously unselected package libc-devtools.
2025-Oct-28 15:39:37.437930
#7 29.83 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Oct-28 15:39:37.437930
#7 29.84 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Oct-28 15:39:37.585210
#7 29.88 Selecting previously unselected package libgpm2:amd64.
2025-Oct-28 15:39:37.585210
#7 29.88 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Oct-28 15:39:37.585210
#7 29.88 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-28 15:39:37.585210
#7 29.91 Selecting previously unselected package make.
2025-Oct-28 15:39:37.585210
#7 29.92 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Oct-28 15:39:37.585210
#7 29.92 Unpacking make (4.3-4.1) ...
2025-Oct-28 15:39:37.585210
#7 29.98 Selecting previously unselected package manpages-dev.
2025-Oct-28 15:39:37.740587
#7 29.99 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Oct-28 15:39:37.740587
#7 29.99 Unpacking manpages-dev (6.03-2) ...
2025-Oct-28 15:39:37.914504
#7 30.31 Setting up media-types (10.0.0) ...
2025-Oct-28 15:39:38.020170
#7 30.32 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-28 15:39:38.020170
#7 30.33 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-28 15:39:38.020170
#7 30.34 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-28 15:39:38.020170
#7 30.34 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-28 15:39:38.020170
#7 30.35 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-28 15:39:38.020170
#7 30.36 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-28 15:39:38.020170
#7 30.37 Setting up manpages (6.03-2) ...
2025-Oct-28 15:39:38.020170
#7 30.37 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Oct-28 15:39:38.020170
#7 30.38 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-28 15:39:38.020170
#7 30.39 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-28 15:39:38.020170
#7 30.40 Setting up binutils-common:amd64 (2.40-2) ...
2025-Oct-28 15:39:38.020170
#7 30.41 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Oct-28 15:39:38.020170
#7 30.42 Setting up linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-28 15:39:38.125827
#7 30.43 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-28 15:39:38.125827
#7 30.43 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:38.125827
#7 30.44 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-28 15:39:38.125827
#7 30.45 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.125827
#7 30.45 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Oct-28 15:39:38.125827
#7 30.46 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Oct-28 15:39:38.125827
#7 30.47 Setting up libjansson4:amd64 (2.14-2) ...
2025-Oct-28 15:39:38.125827
#7 30.47 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:38.125827
#7 30.48 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Oct-28 15:39:38.125827
#7 30.48 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-28 15:39:38.125827
#7 30.49 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-28 15:39:38.125827
#7 30.50 Setting up make (4.3-4.1) ...
2025-Oct-28 15:39:38.125827
#7 30.50 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-28 15:39:38.125827
#7 30.51 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.125827
#7 30.51 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-28 15:39:38.125827
#7 30.52 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Oct-28 15:39:38.238671
#7 30.53 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.238671
#7 30.54 Setting up fonts-dejavu-core (2.37-6) ...
2025-Oct-28 15:39:38.238671
#7 30.57 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-28 15:39:38.238671
#7 30.58 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Oct-28 15:39:38.238671
#7 30.59 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:38.238671
#7 30.59 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-28 15:39:38.238671
#7 30.60 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-28 15:39:38.238671
#7 30.61 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.238671
#7 30.61 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Oct-28 15:39:38.238671
#7 30.62 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-28 15:39:38.238671
#7 30.64 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-28 15:39:38.343312
#7 30.65 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.343312
#7 30.65 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:38.343312
#7 30.66 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.343312
#7 30.67 Setting up libbinutils:amd64 (2.40-2) ...
2025-Oct-28 15:39:38.343312
#7 30.67 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Oct-28 15:39:38.343312
#7 30.68 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-28 15:39:38.343312
#7 30.69 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-28 15:39:38.343312
#7 30.69 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Oct-28 15:39:38.343312
#7 30.70 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Oct-28 15:39:38.343312
#7 30.71 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-28 15:39:38.343312
#7 30.72 Setting up readline-common (8.2-1.3) ...
2025-Oct-28 15:39:38.343312
#7 30.73 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.343312
#7 30.74 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.508825
#7 30.75 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.508825
#7 30.76 Setting up libctf0:amd64 (2.40-2) ...
2025-Oct-28 15:39:38.508825
#7 30.76 Setting up manpages-dev (6.03-2) ...
2025-Oct-28 15:39:38.508825
#7 30.77 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-28 15:39:38.508825
#7 30.78 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:38.508825
#7 30.79 Setting up libxcb1:amd64 (1.15-1) ...
2025-Oct-28 15:39:38.508825
#7 30.80 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-28 15:39:38.508825
#7 30.80 Setting up fontconfig-config (2.14.1-4) ...
2025-Oct-28 15:39:38.508825
#7 30.91 debconf: unable to initialize frontend: Dialog
2025-Oct-28 15:39:38.508825
#7 30.91 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-28 15:39:38.508825
#7 30.91 debconf: falling back to frontend: Readline
2025-Oct-28 15:39:38.508825
#7 30.91 debconf: unable to initialize frontend: Readline
2025-Oct-28 15:39:38.508825
#7 30.91 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-28 15:39:38.508825
#7 30.91 debconf: falling back to frontend: Teletype
2025-Oct-28 15:39:38.733767
#7 31.13 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Oct-28 15:39:38.853289
#7 31.14 Setting up ca-certificates (20230311+deb12u1) ...
2025-Oct-28 15:39:38.853289
#7 31.25 debconf: unable to initialize frontend: Dialog
2025-Oct-28 15:39:38.853289
#7 31.25 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-28 15:39:38.853289
#7 31.25 debconf: falling back to frontend: Readline
2025-Oct-28 15:39:39.004008
#7 31.25 debconf: unable to initialize frontend: Readline
2025-Oct-28 15:39:39.004008
#7 31.25 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-28 15:39:39.004008
#7 31.25 debconf: falling back to frontend: Teletype
2025-Oct-28 15:39:39.619479
#7 32.02 Updating certificates in /etc/ssl/certs...
2025-Oct-28 15:39:40.617448
#7 33.02 142 added, 0 removed; done.
2025-Oct-28 15:39:40.719755
#7 33.05 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Oct-28 15:39:40.719755
#7 33.06 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-28 15:39:40.719755
#7 33.06 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:40.719755
#7 33.07 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-28 15:39:40.719755
#7 33.08 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-28 15:39:40.719755
#7 33.09 Setting up cpp (4:12.2.0-3) ...
2025-Oct-28 15:39:40.719755
#7 33.10 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-28 15:39:40.719755
#7 33.11 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-28 15:39:40.719755
#7 33.11 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-28 15:39:40.719755
#7 33.12 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-28 15:39:40.825644
#7 33.13 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-28 15:39:40.825644
#7 33.14 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-28 15:39:40.825644
#7 33.16 Setting up binutils (2.40-2) ...
2025-Oct-28 15:39:40.825644
#7 33.18 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-28 15:39:40.825644
#7 33.20 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:40.825644
#7 33.20 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Oct-28 15:39:40.825644
#7 33.21 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Oct-28 15:39:40.825644
#7 33.22 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Oct-28 15:39:41.026637
#7 33.23 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:41.026637
#7 33.24 Setting up gcc (4:12.2.0-3) ...
2025-Oct-28 15:39:41.026637
#7 33.26 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-28 15:39:41.026637
#7 33.26 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-28 15:39:41.026637
#7 33.27 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-28 15:39:41.026637
#7 33.28 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-28 15:39:41.810805
#7 34.21 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:41.959934
#7 34.22 Setting up python3 (3.11.2-1+b1) ...
2025-Oct-28 15:39:41.959934
#7 34.23 running python rtupdate hooks for python3.11...
2025-Oct-28 15:39:41.959934
#7 34.23 running python post-rtupdate hooks for python3.11...
2025-Oct-28 15:39:41.959934
#7 34.36 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-28 15:39:42.185334
#7 34.37 Setting up g++ (4:12.2.0-3) ...
2025-Oct-28 15:39:42.185334
#7 34.38 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Oct-28 15:39:42.185334
#7 34.38 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Oct-28 15:39:42.185334
#7 34.42 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Oct-28 15:39:42.185334
#7 34.43 Updating certificates in /etc/ssl/certs...
2025-Oct-28 15:39:42.985078
#7 35.38 0 added, 0 removed; done.
2025-Oct-28 15:39:42.985078
#7 35.38 Running hooks in /etc/ca-certificates/update.d...
2025-Oct-28 15:39:43.137324
#7 35.39 done.
2025-Oct-28 15:39:43.244454
#7 DONE 35.6s
2025-Oct-28 15:39:43.477195
#8 [ 4/10] COPY package*.json ./
2025-Oct-28 15:39:43.477195
#8 DONE 0.0s
2025-Oct-28 15:39:43.477195
2025-Oct-28 15:39:43.477195
#9 [ 5/10] COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-28 15:39:43.477195
#9 DONE 0.0s
2025-Oct-28 15:39:43.477195
2025-Oct-28 15:39:43.477195
#10 [ 6/10] COPY apps/backend/package*.json ./apps/backend/
2025-Oct-28 15:39:43.477195
#10 DONE 0.0s
2025-Oct-28 15:39:43.477195
2025-Oct-28 15:39:43.477195
#11 [ 7/10] RUN npm ci --include=dev
2025-Oct-28 15:40:17.729088
#11 34.40
2025-Oct-28 15:40:17.729088
#11 34.40 added 662 packages, and audited 665 packages in 34s
2025-Oct-28 15:40:17.729088
#11 34.40
2025-Oct-28 15:40:17.729088
#11 34.40 175 packages are looking for funding
2025-Oct-28 15:40:17.729088
#11 34.40   run `npm fund` for details
2025-Oct-28 15:40:17.886412
#11 34.41
2025-Oct-28 15:40:17.886412
#11 34.41 2 moderate severity vulnerabilities
2025-Oct-28 15:40:17.886412
#11 34.41
2025-Oct-28 15:40:17.886412
#11 34.41 To address all issues, run:
2025-Oct-28 15:40:17.886412
#11 34.41   npm audit fix
2025-Oct-28 15:40:17.886412
#11 34.41
2025-Oct-28 15:40:17.886412
#11 34.41 Run `npm audit` for details.
2025-Oct-28 15:40:17.886412
#11 34.41 npm notice
2025-Oct-28 15:40:17.886412
#11 34.41 npm notice New major version of npm available! 10.9.4 -> 11.6.2
2025-Oct-28 15:40:17.886412
#11 34.41 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.2
2025-Oct-28 15:40:17.886412
#11 34.41 npm notice To update run: npm install -g npm@11.6.2
2025-Oct-28 15:40:17.886412
#11 34.41 npm notice
2025-Oct-28 15:40:18.288874
#11 DONE 35.0s
2025-Oct-28 15:40:18.524971
2025-Oct-28 15:40:18.533227
#12 [ 8/10] COPY . .
2025-Oct-28 15:40:18.533227
#12 DONE 0.1s
2025-Oct-28 15:40:18.533227
2025-Oct-28 15:40:18.533227
#13 [ 9/10] RUN npm run build
2025-Oct-28 15:40:18.624193
#13 0.250
2025-Oct-28 15:40:18.624193
#13 0.250 > renting-management-app@1.0.0 build
2025-Oct-28 15:40:18.624193
#13 0.250 > npm run build:frontend && npm run build:backend
2025-Oct-28 15:40:18.624193
#13 0.250
2025-Oct-28 15:40:18.793439
#13 0.419
2025-Oct-28 15:40:18.793439
#13 0.419 > renting-management-app@1.0.0 build:frontend
2025-Oct-28 15:40:18.793439
#13 0.419 > cd apps/frontend && npm run build
2025-Oct-28 15:40:18.793439
#13 0.419
2025-Oct-28 15:40:18.985424
#13 0.611
2025-Oct-28 15:40:18.985424
#13 0.611 > frontend@0.1.0 build
2025-Oct-28 15:40:18.985424
#13 0.611 > next build --turbopack
2025-Oct-28 15:40:18.985424
#13 0.611
2025-Oct-28 15:40:20.499287
#13 2.124 Attention: Next.js now collects completely anonymous telemetry regarding usage.
2025-Oct-28 15:40:20.694188
#13 2.125 This information is used to shape Next.js' roadmap and prioritize features.
2025-Oct-28 15:40:20.694188
#13 2.125 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
2025-Oct-28 15:40:20.694188
#13 2.125 https://nextjs.org/telemetry
2025-Oct-28 15:40:20.694188
#13 2.125
2025-Oct-28 15:40:20.694188
#13 2.221    ▲ Next.js 15.5.4 (Turbopack)
2025-Oct-28 15:40:20.694188
#13 2.222
2025-Oct-28 15:40:20.694188
#13 2.320    Creating an optimized production build ...
2025-Oct-28 15:40:24.411973
#13 6.038 (node:88) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///app/apps/frontend/postcss.config.js is not specified and it doesn't parse as CommonJS.
2025-Oct-28 15:40:24.411973
#13 6.038 Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
2025-Oct-28 15:40:24.411973
#13 6.038 To eliminate this warning, add "type": "module" to /app/apps/frontend/package.json.
2025-Oct-28 15:40:24.411973
#13 6.038 (Use `node --trace-warnings ...` to show where the warning was created)
2025-Oct-28 15:40:38.072673
#13 19.70  ✓ Finished writing to disk in 25ms
2025-Oct-28 15:40:38.267914
#13 19.73  ✓ Compiled successfully in 16.4s
2025-Oct-28 15:40:38.267914
#13 19.74    Linting and checking validity of types ...
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/app/buildings/[id]/page.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 7:20  Warning: 'Floor' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 32:56  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 153:49  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 158:52  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 163:40  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 173:9  Warning: 'handleAddRenter' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 179:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/app/payments/enhanced/page.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 18:3  Warning: 'Users' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 27:29  Warning: 'CardDescription' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 138:25  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 139:25  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 153:9  Warning: 'togglePaymentExpansion' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 432:55  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 448:114  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/app/payments/page.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 11:3  Warning: 'Plus' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 20:26  Warning: 'parseCurrency' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 150:9  Warning: 'handleGenerateAllLeasePayments' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 293:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 305:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 600:56  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 601:55  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 646:67  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 650:89  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 767:63  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 783:43  Warning: 'index' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 784:54  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 785:53  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 863:61  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 866:85  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 886:61  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 1178:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 1180:82  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/app/renters/page.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 45:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 229:29  Warning: Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/BuildingCreationWizard.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 4:13  Warning: 'ChevronLeft' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 4:26  Warning: 'ChevronRight' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 4:40  Warning: 'Save' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 36:59  Warning: 'onSuccess' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/BuildingOverview.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 7:3  Warning: 'Users' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 13:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 15:3  Warning: 'Filter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 26:11  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 211:41  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/BuildingSettingsModal.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 4:30  Warning: 'MapPin' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/BuildingStatsBar.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 9:3  Warning: 'TrendingUp' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/EmptyState.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 21:38  Warning: 'onCreateBuilding' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/FloorAccordion.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 24:10  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 25:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 33:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 36:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 37:23  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 38:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 39:26  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 39:38  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 40:29  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 40:41  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 41:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 42:24  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/FloorNavigationSidebar.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 22:10  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 23:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/InteractiveUnitCard.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 16:16  Warning: 'Renter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 16:24  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 23:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 27:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 28:42  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 29:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 39:3  Warning: 'onManageLease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 40:3  Warning: 'onPaymentRecords' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 41:3  Warning: 'onRenterDetails' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 42:3  Warning: 'onAddRenter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/RenterSelectionModal.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 167:29  Warning: Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/UnifiedBuildingView.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 6:3  Warning: 'Building2' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 7:3  Warning: 'Users' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 9:3  Warning: 'DollarSign' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 10:3  Warning: 'TrendingUp' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 12:3  Warning: 'Filter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 13:3  Warning: 'Settings' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 14:3  Warning: 'RefreshCw' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 15:3  Warning: 'Plus' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 39:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 40:42  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 41:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/UnitCard.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 9:3  Warning: 'Mail' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 14:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 17:16  Warning: 'Renter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 17:24  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 39:11  Warning: 'leases' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/UnitDetailsModal.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 10:3  Warning: 'Calendar' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 11:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/UnitHoverTooltip.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 13:3  Warning: 'AlertCircle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/wizard/BuildingReviewStep.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 12:3  Warning: 'DollarSign' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 21:35  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 24:10  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 53:9  Warning: 'formatCurrency' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/wizard/FloorConfigurationStep.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 27:35  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 33:3  Warning: 'updateFloors' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 38:3  Warning: 'validateStep' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 242:55  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/wizard/UnitConfigurationStep.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 8:3  Warning: 'Copy' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 9:3  Warning: 'Settings' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 12:3  Warning: 'Hash' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 13:3  Warning: 'Type' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 24:38  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 29:35  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 40:3  Warning: 'validateStep' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 41:3  Warning: 'setErrors' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 274:64  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/building/wizard/WizardProgress.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 4:23  Warning: 'Circle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/forms/LeaseForm.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 7:72  Warning: 'Renter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 7:80  Warning: 'Building' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 7:90  Warning: 'Floor' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 98:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 130:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/forms/RenterForm.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 5:32  Warning: 'Mail' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 5:56  Warning: 'AlertTriangle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 48:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 65:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/layout/AdminNavigation.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 22:9  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/lease/ContractViewer.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 3:20  Warning: 'useEffect' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 5:29  Warning: 'FileText' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 5:51  Warning: 'Calendar' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 5:61  Warning: 'DollarSign' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 17:22  Warning: 'setIsPrinting' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/payments/CarryoverHistory.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 16:30  Warning: 'CarryoverHistoryType' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/payments/FIFOPaymentModal.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 3:27  Warning: 'useEffect' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 8:3  Warning: 'CheckCircle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 9:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 13:3  Warning: 'ArrowRight' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 16:29  Warning: 'CardDescription' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 21:10  Warning: 'Payment' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 35:3  Warning: 'renterName' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72 67:71  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 68:60  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 89:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 110:9  Warning: 'formatDate' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.093447
#13 26.72
2025-Oct-28 15:40:45.093447
#13 26.72 ./src/components/payments/ReceiptTemplate.tsx
2025-Oct-28 15:40:45.093447
#13 26.72 250:65  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 285:89  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.093447
#13 26.72 310:66  Warning: Unexpected any. Specify a
2025-Oct-28 15:40:45.104584
different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/components/ui/UnifiedLoadingSystem.tsx
2025-Oct-28 15:40:45.104584
#13 26.72 223:9  Warning: 'config' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/components/ui/formatted-currency-input.tsx
2025-Oct-28 15:40:45.104584
#13 26.72 18:46  Warning: 'min' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72 18:51  Warning: 'step' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/components/ui/professional-number-input.tsx
2025-Oct-28 15:40:45.104584
#13 26.72 18:3  Warning: 'currency' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72 19:3  Warning: 'showCurrency' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72 24:10  Warning: 'isFocused' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72 32:6  Warning: React Hook useEffect has a missing dependency: 'displayValue'. Either include it or remove the dependency array.  react-hooks/exhaustive-deps
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/components/ui/profile-picture-upload.tsx
2025-Oct-28 15:40:45.104584
#13 26.72 136:13  Warning: Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/hooks/useBuildingWizard.ts
2025-Oct-28 15:40:45.104584
#13 26.72 4:10  Warning: 'UNIT_TYPES' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/hooks/useConfirm.ts
2025-Oct-28 15:40:45.104584
#13 26.72 35:6  Warning: React Hook useCallback has a missing dependency: 'state'. Either include it or remove the dependency array.  react-hooks/exhaustive-deps
2025-Oct-28 15:40:45.104584
#13 26.72 40:6  Warning: React Hook useCallback has a missing dependency: 'state'. Either include it or remove the dependency array.  react-hooks/exhaustive-deps
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/hooks/useUnitLease.ts
2025-Oct-28 15:40:45.104584
#13 26.72 3:10  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/lib/api.ts
2025-Oct-28 15:40:45.104584
#13 26.72 307:40  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 308:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 316:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 317:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 325:53  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 326:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 340:57  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 366:64  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 367:49  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 438:64  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 443:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 466:51  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 473:21  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 483:61  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 484:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 529:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/providers/query-provider.tsx
2025-Oct-28 15:40:45.104584
#13 26.72 13:36  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/types/index.ts
2025-Oct-28 15:40:45.104584
#13 26.72 144:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-28 15:40:45.104584
#13 26.72 155:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-28 15:40:45.104584
#13 26.72 175:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-28 15:40:45.104584
#13 26.72 178:34  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 243:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-28 15:40:45.104584
#13 26.72 263:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-28 15:40:45.104584
#13 26.72 370:20  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 371:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 372:20  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 373:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 397:17  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/utils/buildingHelpers.ts
2025-Oct-28 15:40:45.104584
#13 26.72 1:33  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72 1:40  Warning: 'Payment' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72 29:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 75:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 120:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 175:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 178:17  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 179:17  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72 214:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 ./src/utils/formatters.ts
2025-Oct-28 15:40:45.104584
#13 26.72 58:9  Warning: 'commasBeforeCursor' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-28 15:40:45.104584
#13 26.72
2025-Oct-28 15:40:45.104584
#13 26.72 info  - Need to disable some ESLint rules? Learn more here: https://nextjs.org/docs/app/api-reference/config/eslint#disabling-rules
2025-Oct-28 15:40:49.812860
#13 31.43    Collecting page data ...
2025-Oct-28 15:40:51.029448
#13 32.65    Generating static pages (0/9) ...
2025-Oct-28 15:40:52.085081
#13 33.71    Generating static pages (2/9)
2025-Oct-28 15:40:52.308113
#13 33.71    Generating static pages (4/9)
2025-Oct-28 15:40:52.308113
#13 33.71    Generating static pages (6/9)
2025-Oct-28 15:40:52.308113
#13 33.78  ✓ Generating static pages (9/9)
2025-Oct-28 15:40:52.553066
#13 34.18    Finalizing page optimization ...
2025-Oct-28 15:40:52.553066
#13 34.18    Collecting build traces ...
2025-Oct-28 15:41:03.669872
#13 45.29
2025-Oct-28 15:41:03.829263
#13 45.30 Route (app)                         Size  First Load JS
2025-Oct-28 15:41:03.840192
#13 45.30 ┌ ○ /                            44.8 kB         178 kB
2025-Oct-28 15:41:03.840192
#13 45.30 ├ ○ /_not-found                      0 B         134 kB
2025-Oct-28 15:41:03.840192
#13 45.30 ├ ○ /buildings                   92.9 kB         226 kB
2025-Oct-28 15:41:03.840192
#13 45.30 ├ ƒ /buildings/[id]              61.8 kB         195 kB
2025-Oct-28 15:41:03.840192
#13 45.30 ├ ○ /payments                    62.6 kB         196 kB
2025-Oct-28 15:41:03.840192
#13 45.30 ├ ○ /payments/enhanced           57.3 kB         191 kB
2025-Oct-28 15:41:03.840192
#13 45.30 └ ○ /renters                     64.9 kB         199 kB
2025-Oct-28 15:41:03.840192
#13 45.30 + First Load JS shared by all     154 kB
2025-Oct-28 15:41:03.840192
#13 45.30   ├ chunks/196b449e012375ef.js   15.9 kB
2025-Oct-28 15:41:03.840192
#13 45.30   ├ chunks/27809a94736612ee.js   17.2 kB
2025-Oct-28 15:41:03.840192
#13 45.30   ├ chunks/6cd2aa1745317abf.js   59.2 kB
2025-Oct-28 15:41:03.840192
#13 45.30   ├ chunks/743ef0792dd30de1.js   20.6 kB
2025-Oct-28 15:41:03.840192
#13 45.30   ├ chunks/637dbdb7c406ae2a.css  19.6 kB
2025-Oct-28 15:41:03.840192
#13 45.30   └ other shared chunks (total)  21.4 kB
2025-Oct-28 15:41:03.840192
#13 45.30
2025-Oct-28 15:41:03.840192
#13 45.30
2025-Oct-28 15:41:03.840192
#13 45.30 ○  (Static)   prerendered as static content
2025-Oct-28 15:41:03.840192
#13 45.30 ƒ  (Dynamic)  server-rendered on demand
2025-Oct-28 15:41:03.840192
#13 45.30
2025-Oct-28 15:41:03.943624
#13 45.57
2025-Oct-28 15:41:03.943624
#13 45.57 > renting-management-app@1.0.0 build:backend
2025-Oct-28 15:41:03.943624
#13 45.57 > cd apps/backend && npm run build
2025-Oct-28 15:41:03.943624
#13 45.57
2025-Oct-28 15:41:04.154507
#13 45.78
2025-Oct-28 15:41:04.154507
#13 45.78 > backend@1.0.0 build
2025-Oct-28 15:41:04.154507
#13 45.78 > tsc
2025-Oct-28 15:41:04.154507
#13 45.78
2025-Oct-28 15:41:08.753204
#13 DONE 50.4s
2025-Oct-28 15:41:08.853379
#14 [10/10] RUN chmod +x start.sh
2025-Oct-28 15:41:08.853379
#14 DONE 0.1s
2025-Oct-28 15:41:09.010350
#15 exporting to image
2025-Oct-28 15:41:09.010350
#15 exporting layers
2025-Oct-28 15:41:19.650695
#15 exporting layers 10.8s done
2025-Oct-28 15:41:19.700356
#15 writing image sha256:ee0d4fd3681b4395ddf0723b326ffd4447100c79e80c568481e16b4dbb52e944 done
2025-Oct-28 15:41:19.700356
#15 naming to docker.io/library/gk44cooo4skc0sogwsoog0c8:9f34e00d2ab2f34f59e070a35ea27ade8bb825ca done
2025-Oct-28 15:41:19.700356
#15 DONE 10.8s
2025-Oct-28 15:41:19.726475
Building docker image completed.
2025-Oct-28 15:41:19.746273
----------------------------------------
2025-Oct-28 15:41:19.761897
Rolling update started.
2025-Oct-28 15:41:20.457072
[CMD]: docker exec y4sg4kgkowgwk8ocsg0wc4s4 bash -c 'SOURCE_COMMIT=9f34e00d2ab2f34f59e070a35ea27ade8bb825ca COOLIFY_URL=https://admin.almalakya.sbs COOLIFY_FQDN=admin.almalakya.sbs COOLIFY_BRANCH=main COOLIFY_RESOURCE_UUID=gk44cooo4skc0sogwsoog0c8 COOLIFY_CONTAINER_NAME=gk44cooo4skc0sogwsoog0c8-153848435198  docker compose --project-name gk44cooo4skc0sogwsoog0c8 --project-directory /artifacts/y4sg4kgkowgwk8ocsg0wc4s4 -f /artifacts/y4sg4kgkowgwk8ocsg0wc4s4/docker-compose.yaml up --build -d'
2025-Oct-28 15:41:20.457072
time="2025-10-28T15:41:20Z" level=warning msg="Found orphan containers ([gk44cooo4skc0sogwsoog0c8-175106148059]) for this project. If you removed or renamed this service in your compose file, you can run this command with the --remove-orphans flag to clean it up."
2025-Oct-28 15:41:20.467484
Container gk44cooo4skc0sogwsoog0c8-153848435198  Creating
2025-Oct-28 15:41:20.534828
gk44cooo4skc0sogwsoog0c8-153848435198 Your kernel does not support memory swappiness capabilities or the cgroup is not mounted. Memory swappiness discarded.
2025-Oct-28 15:41:20.543837
Container gk44cooo4skc0sogwsoog0c8-153848435198  Created
2025-Oct-28 15:41:20.543837
Container gk44cooo4skc0sogwsoog0c8-153848435198  Starting
2025-Oct-28 15:41:20.866336
Container gk44cooo4skc0sogwsoog0c8-153848435198  Started
2025-Oct-28 15:41:20.887207
New container started.
2025-Oct-28 15:41:20.904422
Removing old containers.
2025-Oct-28 15:41:51.982483
[CMD]: docker stop --time=30 gk44cooo4skc0sogwsoog0c8-175106148059
2025-Oct-28 15:41:51.982483
gk44cooo4skc0sogwsoog0c8-175106148059
2025-Oct-28 15:41:52.937206
[CMD]: docker rm -f gk44cooo4skc0sogwsoog0c8-175106148059
2025-Oct-28 15:41:52.937206
gk44cooo4skc0sogwsoog0c8-175106148059
2025-Oct-28 15:41:52.956694
Rolling update completed.
2025-Oct-28 15:41:54.273715
Gracefully shutting down build container: y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:41:54.884166
[CMD]: docker stop --time=30 y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:41:54.884166
y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:41:55.386415
[CMD]: docker rm -f y4sg4kgkowgwk8ocsg0wc4s4
2025-Oct-28 15:41:55.386415
Error response from daemon: No such container: y4sg4kgkowgwk8ocsg0wc4s4