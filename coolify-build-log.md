2025-Oct-27 17:42:47.265099
Starting deployment of enki-somer/renter:main to localhost.
2025-Oct-27 17:42:48.149870
Preparing container with helper image: ghcr.io/coollabsio/coolify-helper:1.0.11.
2025-Oct-27 17:42:48.618682
[CMD]: docker stop --time=30 z44csc0csgwkckowg04o08c8
2025-Oct-27 17:42:48.618682
Error response from daemon: No such container: z44csc0csgwkckowg04o08c8
2025-Oct-27 17:42:49.087094
[CMD]: docker rm -f z44csc0csgwkckowg04o08c8
2025-Oct-27 17:42:49.087094
Error response from daemon: No such container: z44csc0csgwkckowg04o08c8
2025-Oct-27 17:42:49.568400
[CMD]: docker run -d --network coolify --name z44csc0csgwkckowg04o08c8  --rm -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/coollabsio/coolify-helper:1.0.11
2025-Oct-27 17:42:49.568400
571309cc3cfa16453615881c3ec35ac2941641891109e2ebcfc126859e5c57f4
2025-Oct-27 17:42:52.517937
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'GIT_SSH_COMMAND="ssh -o ConnectTimeout=30 -p 22 -o Port=22 -o LogLevel=ERROR -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git ls-remote https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git refs/heads/main'
2025-Oct-27 17:42:52.517937
16fd6db01b63a97f56770bf4ae9ced74fd9b625e	refs/heads/main
2025-Oct-27 17:42:52.968812
----------------------------------------
2025-Oct-27 17:42:52.978613
Importing enki-somer/renter:main (commit sha HEAD) to /artifacts/z44csc0csgwkckowg04o08c8.
2025-Oct-27 17:42:53.523281
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'git clone --depth=1 --recurse-submodules --shallow-submodules -b 'main' 'https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git' '/artifacts/z44csc0csgwkckowg04o08c8' && cd /artifacts/z44csc0csgwkckowg04o08c8 && if [ -f .gitmodules ]; then git submodule sync && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git submodule update --init --recursive --depth=1; fi && cd /artifacts/z44csc0csgwkckowg04o08c8 && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git lfs pull'
2025-Oct-27 17:42:53.523281
Cloning into '/artifacts/z44csc0csgwkckowg04o08c8'...
2025-Oct-27 17:42:55.942514
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'cd /artifacts/z44csc0csgwkckowg04o08c8 && git log -1 16fd6db01b63a97f56770bf4ae9ced74fd9b625e --pretty=%B'
2025-Oct-27 17:42:55.942514
\Add start script to properly run both frontend and backend services"
2025-Oct-27 17:42:56.412015
Image not found (gk44cooo4skc0sogwsoog0c8:16fd6db01b63a97f56770bf4ae9ced74fd9b625e). Building new image.
2025-Oct-27 17:42:59.458850
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'cat /artifacts/z44csc0csgwkckowg04o08c8/Dockerfile'
2025-Oct-27 17:42:59.458850
FROM node:22-slim
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Set working directory
2025-Oct-27 17:42:59.458850
WORKDIR /app
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Install dependencies needed for native modules
2025-Oct-27 17:42:59.458850
RUN apt-get update && apt-get install -y \
2025-Oct-27 17:42:59.458850
python3 \
2025-Oct-27 17:42:59.458850
make \
2025-Oct-27 17:42:59.458850
g++ \
2025-Oct-27 17:42:59.458850
&& rm -rf /var/lib/apt/lists/*
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Copy all package files (including workspaces)
2025-Oct-27 17:42:59.458850
COPY package*.json ./
2025-Oct-27 17:42:59.458850
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 17:42:59.458850
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Install all dependencies including devDependencies (needed for build)
2025-Oct-27 17:42:59.458850
# Don't set NODE_ENV=production before npm ci, it skips devDependencies
2025-Oct-27 17:42:59.458850
RUN npm ci --include=dev
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Copy application code
2025-Oct-27 17:42:59.458850
COPY . .
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Build the application
2025-Oct-27 17:42:59.458850
ARG NODE_ENV=production
2025-Oct-27 17:42:59.458850
ENV NODE_ENV=$NODE_ENV
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
2025-Oct-27 17:42:59.458850
ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
RUN npm run build
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Make start script executable
2025-Oct-27 17:42:59.458850
RUN chmod +x start.sh
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Expose ports
2025-Oct-27 17:42:59.458850
EXPOSE 3000 5000
2025-Oct-27 17:42:59.458850
2025-Oct-27 17:42:59.458850
# Start both frontend and backend applications
2025-Oct-27 17:42:59.458850
# Frontend: Next.js on port 3000
2025-Oct-27 17:42:59.458850
# Backend: Node.js API on port 5000
2025-Oct-27 17:42:59.458850
CMD ["./start.sh"]
2025-Oct-27 17:43:00.109641
----------------------------------------
2025-Oct-27 17:43:00.122011
⚠️ Build-time environment variable warning: NODE_ENV=production
2025-Oct-27 17:43:00.133808
Affects: Node.js/npm/yarn/bun/pnpm
2025-Oct-27 17:43:00.144581
Issue: Skips devDependencies installation which are often required for building (webpack, typescript, etc.)
2025-Oct-27 17:43:00.154515
Recommendation: Uncheck "Available at Buildtime" or use "development" during build
2025-Oct-27 17:43:00.164119
2025-Oct-27 17:43:00.180667
💡 Tips to resolve build issues:
2025-Oct-27 17:43:00.195113
1. Set these variables as "Runtime only" in the environment variables settings
2025-Oct-27 17:43:00.206656
2. Use different values for build-time (e.g., NODE_ENV=development for build)
2025-Oct-27 17:43:00.218863
3. Consider using multi-stage Docker builds to separate build and runtime environments
2025-Oct-27 17:43:00.751111
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'cat /artifacts/z44csc0csgwkckowg04o08c8/Dockerfile'
2025-Oct-27 17:43:00.751111
FROM node:22-slim
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Set working directory
2025-Oct-27 17:43:00.751111
WORKDIR /app
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Install dependencies needed for native modules
2025-Oct-27 17:43:00.751111
RUN apt-get update && apt-get install -y \
2025-Oct-27 17:43:00.751111
python3 \
2025-Oct-27 17:43:00.751111
make \
2025-Oct-27 17:43:00.751111
g++ \
2025-Oct-27 17:43:00.751111
&& rm -rf /var/lib/apt/lists/*
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Copy all package files (including workspaces)
2025-Oct-27 17:43:00.751111
COPY package*.json ./
2025-Oct-27 17:43:00.751111
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 17:43:00.751111
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Install all dependencies including devDependencies (needed for build)
2025-Oct-27 17:43:00.751111
# Don't set NODE_ENV=production before npm ci, it skips devDependencies
2025-Oct-27 17:43:00.751111
RUN npm ci --include=dev
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Copy application code
2025-Oct-27 17:43:00.751111
COPY . .
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Build the application
2025-Oct-27 17:43:00.751111
ARG NODE_ENV=production
2025-Oct-27 17:43:00.751111
ENV NODE_ENV=$NODE_ENV
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
2025-Oct-27 17:43:00.751111
ENV PATH="/app/node_modules/.bin:$PATH"
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
RUN npm run build
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Make start script executable
2025-Oct-27 17:43:00.751111
RUN chmod +x start.sh
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Expose ports
2025-Oct-27 17:43:00.751111
EXPOSE 3000 5000
2025-Oct-27 17:43:00.751111
2025-Oct-27 17:43:00.751111
# Start both frontend and backend applications
2025-Oct-27 17:43:00.751111
# Frontend: Next.js on port 3000
2025-Oct-27 17:43:00.751111
# Backend: Node.js API on port 5000
2025-Oct-27 17:43:00.751111
CMD ["./start.sh"]
2025-Oct-27 17:43:01.447704
----------------------------------------
2025-Oct-27 17:43:01.455729
Building docker image started.
2025-Oct-27 17:43:01.463717
To check the current progress, click on Show Debug Logs.
2025-Oct-27 17:43:02.542960
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'cat /artifacts/build.sh'
2025-Oct-27 17:43:02.542960
docker build  --add-host coolify:10.0.1.5 --add-host coolify-db:10.0.1.2 --add-host coolify-realtime:10.0.1.3 --add-host coolify-redis:10.0.1.4 --network host -f /artifacts/z44csc0csgwkckowg04o08c8/Dockerfile --build-arg SOURCE_COMMIT='16fd6db01b63a97f56770bf4ae9ced74fd9b625e' --build-arg DATABASE_URL='postgresql://salah:enki@localhost:5432/renterdb' --build-arg DB_HOST='localhost' --build-arg DB_NAME='renterdb' --build-arg DB_PASSWORD='enki' --build-arg DB_PORT='5432' --build-arg DB_USER='salah' --build-arg FRONTEND_URL='http://localhost:3000' --build-arg JWT_EXPIRES_IN='7d' --build-arg JWT_SECRET='your-super-secret-jwt-key-here' --build-arg NODE_ENV='production' --build-arg PORT='5000' --build-arg RATE_LIMIT_MAX_REQUESTS='100' --build-arg RATE_LIMIT_WINDOW_MS='900000' --build-arg WHATSAPP_API_TOKEN='' --build-arg WHATSAPP_PHONE_NUMBER_ID='' --build-arg COOLIFY_URL='https://admin.almalakya.sbs' --build-arg COOLIFY_FQDN='admin.almalakya.sbs' --build-arg COOLIFY_BRANCH='main' --build-arg COOLIFY_RESOURCE_UUID='gk44cooo4skc0sogwsoog0c8' --build-arg COOLIFY_CONTAINER_NAME='gk44cooo4skc0sogwsoog0c8-174246081420' --build-arg COOLIFY_BUILD_SECRETS_HASH=73911d259d75724d3b7c53399ced2814bd760e154f6a004b2da7a90c177fb4ca --build-arg 'COOLIFY_URL=https://admin.almalakya.sbs' --build-arg 'COOLIFY_FQDN=admin.almalakya.sbs' --build-arg 'COOLIFY_BRANCH=main' --build-arg 'COOLIFY_RESOURCE_UUID=gk44cooo4skc0sogwsoog0c8' --build-arg 'COOLIFY_CONTAINER_NAME=gk44cooo4skc0sogwsoog0c8-174246081420' --progress plain -t gk44cooo4skc0sogwsoog0c8:16fd6db01b63a97f56770bf4ae9ced74fd9b625e /artifacts/z44csc0csgwkckowg04o08c8
2025-Oct-27 17:43:03.492183
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'bash /artifacts/build.sh'
2025-Oct-27 17:43:03.492183
#0 building with "default" instance using docker driver
2025-Oct-27 17:43:03.492183
2025-Oct-27 17:43:03.492183
#1 [internal] load build definition from Dockerfile
2025-Oct-27 17:43:03.492183
#1 transferring dockerfile: 1.87kB done
2025-Oct-27 17:43:03.492183
#1 DONE 0.0s
2025-Oct-27 17:43:03.492183
2025-Oct-27 17:43:03.492183
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Oct-27 17:43:04.373367
#2 DONE 1.0s
2025-Oct-27 17:43:04.492581
#3 [internal] load .dockerignore
2025-Oct-27 17:43:04.492581
#3 transferring context: 163B done
2025-Oct-27 17:43:04.492581
#3 DONE 0.0s
2025-Oct-27 17:43:04.492581
2025-Oct-27 17:43:04.492581
#4 [ 1/10] FROM docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b
2025-Oct-27 17:43:04.492581
#4 DONE 0.0s
2025-Oct-27 17:43:04.492581
2025-Oct-27 17:43:04.492581
#5 [ 2/10] WORKDIR /app
2025-Oct-27 17:43:04.492581
#5 CACHED
2025-Oct-27 17:43:04.492581
2025-Oct-27 17:43:04.492581
#6 [internal] load build context
2025-Oct-27 17:43:04.492581
#6 transferring context: 2.18MB 0.1s done
2025-Oct-27 17:43:04.649938
#6 DONE 0.1s
2025-Oct-27 17:43:04.649938
2025-Oct-27 17:43:04.649938
#7 [ 3/10] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Oct-27 17:43:09.846469
#7 5.442 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Oct-27 17:43:09.976409
#7 5.461 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Oct-27 17:43:09.976409
#7 5.462 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Oct-27 17:43:09.976409
#7 5.572 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Oct-27 17:43:10.081842
#7 5.677 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Oct-27 17:43:10.322457
#7 5.766 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [283 kB]
2025-Oct-27 17:43:11.496597
#7 7.092 Fetched 9336 kB in 7s (1341 kB/s)
2025-Oct-27 17:43:11.496597
#7 7.092 Reading package lists...
2025-Oct-27 17:43:12.268770
2025-Oct-27 17:43:12.462973
#7 7.907 Reading package lists...
2025-Oct-27 17:43:13.083459
2025-Oct-27 17:43:13.263122
#7 8.708 Building dependency tree...
2025-Oct-27 17:43:13.311121
#7 8.907 Reading state information...
2025-Oct-27 17:43:13.461689
2025-Oct-27 17:43:13.543266
#7 9.138 The following additional packages will be installed:
2025-Oct-27 17:43:13.543266
#7 9.138   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 17:43:13.696510
#7 9.138   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Oct-27 17:43:13.696510
#7 9.138   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Oct-27 17:43:13.696510
#7 9.138   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Oct-27 17:43:13.696510
#7 9.138   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Oct-27 17:43:13.696510
#7 9.138   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Oct-27 17:43:13.696510
#7 9.138   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Oct-27 17:43:13.696510
#7 9.139   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Oct-27 17:43:13.696510
#7 9.139   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Oct-27 17:43:13.696510
#7 9.139   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Oct-27 17:43:13.696510
#7 9.139   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Oct-27 17:43:13.696510
#7 9.139   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Oct-27 17:43:13.696510
#7 9.139   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Oct-27 17:43:13.696510
#7 9.139   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Oct-27 17:43:13.696510
#7 9.139   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Oct-27 17:43:13.696510
#7 9.139   rpcsvc-proto
2025-Oct-27 17:43:13.696510
#7 9.141 Suggested packages:
2025-Oct-27 17:43:13.696510
#7 9.141   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Oct-27 17:43:13.696510
#7 9.141   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Oct-27 17:43:13.696510
#7 9.141   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Oct-27 17:43:13.696510
#7 9.141   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Oct-27 17:43:13.696510
#7 9.141   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Oct-27 17:43:14.254885
#7 9.850 The following NEW packages will be installed:
2025-Oct-27 17:43:14.254885
#7 9.850   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 17:43:14.409064
#7 9.851   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Oct-27 17:43:14.409064
#7 9.851   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Oct-27 17:43:14.409064
#7 9.851   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Oct-27 17:43:14.409064
#7 9.851   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Oct-27 17:43:14.409064
#7 9.851   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Oct-27 17:43:14.409064
#7 9.851   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Oct-27 17:43:14.409064
#7 9.851   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Oct-27 17:43:14.409064
#7 9.851   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Oct-27 17:43:14.409064
#7 9.851   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Oct-27 17:43:14.409064
#7 9.852   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Oct-27 17:43:14.409064
#7 9.852   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Oct-27 17:43:14.409064
#7 9.852   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Oct-27 17:43:14.409064
#7 9.852   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Oct-27 17:43:14.409064
#7 9.853   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Oct-27 17:43:14.409064
#7 9.854   python3.11-minimal readline-common rpcsvc-proto
2025-Oct-27 17:43:20.466751
#7 16.06 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Oct-27 17:43:20.466751
#7 16.06 Need to get 91.3 MB of archives.
2025-Oct-27 17:43:20.466751
#7 16.06 After this operation, 354 MB of additional disk space will be used.
2025-Oct-27 17:43:20.466751
#7 16.06 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Oct-27 17:43:20.570886
#7 16.10 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Oct-27 17:43:20.570886
#7 16.11 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Oct-27 17:43:20.570886
#7 16.11 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Oct-27 17:43:20.570886
#7 16.13 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 17:43:20.570886
#7 16.13 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Oct-27 17:43:20.570886
#7 16.13 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Oct-27 17:43:20.570886
#7 16.14 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Oct-27 17:43:20.570886
#7 16.15 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Oct-27 17:43:20.570886
#7 16.15 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Oct-27 17:43:20.570886
#7 16.15 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Oct-27 17:43:20.570886
#7 16.17 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Oct-27 17:43:20.735298
#7 16.17 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Oct-27 17:43:20.735298
#7 16.17 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 17:43:20.735298
#7 16.17 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Oct-27 17:43:20.735298
#7 16.18 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Oct-27 17:43:20.735298
#7 16.18 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Oct-27 17:43:20.735298
#7 16.18 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Oct-27 17:43:20.735298
#7 16.19 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Oct-27 17:43:20.735298
#7 16.21 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Oct-27 17:43:20.735298
#7 16.21 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Oct-27 17:43:20.735298
#7 16.22 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Oct-27 17:43:20.735298
#7 16.22 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Oct-27 17:43:20.735298
#7 16.22 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Oct-27 17:43:20.735298
#7 16.22 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Oct-27 17:43:20.735298
#7 16.24 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Oct-27 17:43:20.735298
#7 16.24 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Oct-27 17:43:20.735298
#7 16.24 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Oct-27 17:43:20.735298
#7 16.25 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Oct-27 17:43:20.735298
#7 16.25 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Oct-27 17:43:20.735298
#7 16.33 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Oct-27 17:43:20.835624
#7 16.33 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Oct-27 17:43:20.835624
#7 16.34 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Oct-27 17:43:20.835624
#7 16.34 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Oct-27 17:43:20.835624
#7 16.34 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Oct-27 17:43:20.835624
#7 16.34 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Oct-27 17:43:20.835624
#7 16.35 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Oct-27 17:43:20.835624
#7 16.35 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Oct-27 17:43:20.835624
#7 16.37 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Oct-27 17:43:20.835624
#7 16.37 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Oct-27 17:43:20.835624
#7 16.39 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Oct-27 17:43:20.835624
#7 16.40 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Oct-27 17:43:20.835624
#7 16.40 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Oct-27 17:43:20.835624
#7 16.43 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Oct-27 17:43:21.022796
#7 16.62 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Oct-27 17:43:21.188375
#7 16.62 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Oct-27 17:43:21.188375
#7 16.62 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.153-1 [2192 kB]
2025-Oct-27 17:43:21.188375
#7 16.64 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Oct-27 17:43:21.188375
#7 16.64 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Oct-27 17:43:21.188375
#7 16.64 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Oct-27 17:43:21.188375
#7 16.64 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Oct-27 17:43:21.188375
#7 16.64 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Oct-27 17:43:21.188375
#7 16.66 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Oct-27 17:43:21.188375
#7 16.68 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Oct-27 17:43:21.188375
#7 16.78 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Oct-27 17:43:21.289663
#7 16.78 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Oct-27 17:43:21.289663
#7 16.79 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Oct-27 17:43:21.289663
#7 16.81 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Oct-27 17:43:21.289663
#7 16.81 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Oct-27 17:43:21.289663
#7 16.82 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Oct-27 17:43:21.289663
#7 16.83 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Oct-27 17:43:21.289663
#7 16.85 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Oct-27 17:43:21.289663
#7 16.85 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Oct-27 17:43:21.289663
#7 16.85 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Oct-27 17:43:21.289663
#7 16.85 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Oct-27 17:43:21.289663
#7 16.85 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Oct-27 17:43:21.289663
#7 16.86 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Oct-27 17:43:21.289663
#7 16.86 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Oct-27 17:43:21.289663
#7 16.86 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Oct-27 17:43:21.289663
#7 16.87 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Oct-27 17:43:21.289663
#7 16.87 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Oct-27 17:43:21.289663
#7 16.87 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Oct-27 17:43:21.289663
#7 16.88 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Oct-27 17:43:21.289663
#7 16.88 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Oct-27 17:43:21.289663
#7 16.88 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Oct-27 17:43:21.289663
#7 16.88 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Oct-27 17:43:21.289663
#7 16.88 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Oct-27 17:43:21.467106
#7 16.89 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Oct-27 17:43:21.467106
#7 16.89 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Oct-27 17:43:21.467106
#7 16.89 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Oct-27 17:43:21.467106
#7 16.89 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Oct-27 17:43:21.467106
#7 16.89 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Oct-27 17:43:21.467106
#7 16.90 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Oct-27 17:43:21.467106
#7 16.90 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Oct-27 17:43:21.467106
#7 16.90 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Oct-27 17:43:21.467106
#7 16.91 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Oct-27 17:43:21.467106
#7 16.91 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Oct-27 17:43:21.467106
#7 16.91 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Oct-27 17:43:21.467106
#7 16.91 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Oct-27 17:43:21.545465
#7 17.14 debconf: delaying package configuration, since apt-utils is not installed
2025-Oct-27 17:43:21.791412
#7 17.18 Fetched 91.3 MB in 7s (12.9 MB/s)
2025-Oct-27 17:43:21.791412
#7 17.22 Selecting previously unselected package libssl3:amd64.
2025-Oct-27 17:43:21.791412
#7 17.22 (Reading database ... 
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
2025-Oct-27 17:43:21.791412
#7 17.23 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 17:43:21.791412
#7 17.24 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 17:43:21.856425
#7 17.45 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Oct-27 17:43:21.994665
#7 17.45 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 17:43:21.994665
#7 17.46 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:21.994665
#7 17.59 Selecting previously unselected package libexpat1:amd64.
2025-Oct-27 17:43:22.202718
#7 17.59 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Oct-27 17:43:22.202718
#7 17.59 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 17:43:22.202718
#7 17.64 Selecting previously unselected package python3.11-minimal.
2025-Oct-27 17:43:22.202718
#7 17.64 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 17:43:22.202718
#7 17.65 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:22.315731
#7 17.91 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 17:43:22.494422
#7 17.92 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:22.494422
#7 17.93 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 17:43:22.494422
#7 17.94 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:23.497153
#7 19.09 Selecting previously unselected package python3-minimal.
2025-Oct-27 17:43:23.497153
#7 19.09 (Reading database ...
2025-Oct-27 17:43:23.598164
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
2025-Oct-27 17:43:23.598164
#7 19.11 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 17:43:23.598164
#7 19.11 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 17:43:23.598164
#7 19.15 Selecting previously unselected package media-types.
2025-Oct-27 17:43:23.598164
#7 19.15 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Oct-27 17:43:23.598164
#7 19.15 Unpacking media-types (10.0.0) ...
2025-Oct-27 17:43:23.598164
#7 19.19 Selecting previously unselected package libncursesw6:amd64.
2025-Oct-27 17:43:23.598164
#7 19.19 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Oct-27 17:43:23.731334
#7 19.20 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 17:43:23.731334
#7 19.25 Selecting previously unselected package libkrb5support0:amd64.
2025-Oct-27 17:43:23.731334
#7 19.25 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 17:43:23.731334
#7 19.25 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:23.731334
#7 19.28 Selecting previously unselected package libk5crypto3:amd64.
2025-Oct-27 17:43:23.731334
#7 19.29 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 17:43:23.731334
#7 19.29 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:23.731334
#7 19.33 Selecting previously unselected package libkeyutils1:amd64.
2025-Oct-27 17:43:23.847985
#7 19.33 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Oct-27 17:43:23.847985
#7 19.33 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 17:43:23.847985
#7 19.37 Selecting previously unselected package libkrb5-3:amd64.
2025-Oct-27 17:43:23.847985
#7 19.37 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 17:43:23.847985
#7 19.37 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:23.847985
#7 19.44 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Oct-27 17:43:23.982826
#7 19.45 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 17:43:23.982826
#7 19.45 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:23.982826
#7 19.50 Selecting previously unselected package libtirpc-common.
2025-Oct-27 17:43:23.982826
#7 19.50 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Oct-27 17:43:23.982826
#7 19.50 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 17:43:23.982826
#7 19.53 Selecting previously unselected package libtirpc3:amd64.
2025-Oct-27 17:43:23.982826
#7 19.54 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 17:43:23.982826
#7 19.54 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 17:43:23.982826
#7 19.58 Selecting previously unselected package libnsl2:amd64.
2025-Oct-27 17:43:24.122150
#7 19.58 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Oct-27 17:43:24.122150
#7 19.58 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 17:43:24.122150
#7 19.62 Selecting previously unselected package readline-common.
2025-Oct-27 17:43:24.122150
#7 19.62 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Oct-27 17:43:24.122150
#7 19.62 Unpacking readline-common (8.2-1.3) ...
2025-Oct-27 17:43:24.122150
#7 19.66 Selecting previously unselected package libreadline8:amd64.
2025-Oct-27 17:43:24.122150
#7 19.66 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Oct-27 17:43:24.122150
#7 19.67 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 17:43:24.122150
#7 19.72 Selecting previously unselected package libsqlite3-0:amd64.
2025-Oct-27 17:43:24.372450
#7 19.72 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Oct-27 17:43:24.372450
#7 19.72 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 17:43:24.372450
#7 19.81 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Oct-27 17:43:24.372450
#7 19.81 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 17:43:24.372450
#7 19.82 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:24.431740
#7 20.03 Selecting previously unselected package python3.11.
2025-Oct-27 17:43:24.675339
#7 20.03 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 17:43:24.675339
#7 20.03 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:24.675339
#7 20.08 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Oct-27 17:43:24.675339
#7 20.08 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 17:43:24.675339
#7 20.09 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 17:43:24.675339
#7 20.12 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 17:43:24.750293
#7 20.35 Selecting previously unselected package python3.
2025-Oct-27 17:43:24.750293
#7 20.35 (Reading database ...
2025-Oct-27 17:43:24.958108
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
2025-Oct-27 17:43:24.958108
#7 20.36 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 17:43:24.958108
#7 20.36 Unpacking python3 (3.11.2-1+b1) ...
2025-Oct-27 17:43:24.958108
#7 20.40 Selecting previously unselected package openssl.
2025-Oct-27 17:43:24.958108
#7 20.40 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 17:43:24.958108
#7 20.40 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 17:43:24.962833
#7 20.55 Selecting previously unselected package ca-certificates.
2025-Oct-27 17:43:25.065775
#7 20.56 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Oct-27 17:43:25.065775
#7 20.56 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Oct-27 17:43:25.065775
#7 20.62 Selecting previously unselected package krb5-locales.
2025-Oct-27 17:43:25.065775
#7 20.62 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Oct-27 17:43:25.065775
#7 20.63 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:25.065775
#7 20.66 Selecting previously unselected package manpages.
2025-Oct-27 17:43:25.204507
#7 20.66 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Oct-27 17:43:25.204507
#7 20.67 Unpacking manpages (6.03-2) ...
2025-Oct-27 17:43:25.204507
#7 20.80 Selecting previously unselected package binutils-common:amd64.
2025-Oct-27 17:43:25.359993
#7 20.80 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Oct-27 17:43:25.359993
#7 20.80 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Oct-27 17:43:25.559250
#7 21.15 Selecting previously unselected package libbinutils:amd64.
2025-Oct-27 17:43:25.660712
#7 21.16 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Oct-27 17:43:25.660712
#7 21.16 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Oct-27 17:43:25.660712
#7 21.26 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Oct-27 17:43:25.761865
#7 21.26 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Oct-27 17:43:25.761865
#7 21.26 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 17:43:25.761865
#7 21.30 Selecting previously unselected package libctf0:amd64.
2025-Oct-27 17:43:25.761865
#7 21.31 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Oct-27 17:43:25.761865
#7 21.31 Unpacking libctf0:amd64 (2.40-2) ...
2025-Oct-27 17:43:25.761865
#7 21.36 Selecting previously unselected package libgprofng0:amd64.
2025-Oct-27 17:43:25.761865
#7 21.36 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Oct-27 17:43:25.891500
#7 21.36 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 17:43:25.891500
#7 21.49 Selecting previously unselected package libjansson4:amd64.
2025-Oct-27 17:43:26.098817
#7 21.49 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Oct-27 17:43:26.098817
#7 21.50 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Oct-27 17:43:26.098817
#7 21.54 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Oct-27 17:43:26.098817
#7 21.54 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Oct-27 17:43:26.098817
#7 21.54 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 17:43:26.290817
#7 21.89 Selecting previously unselected package binutils.
2025-Oct-27 17:43:26.455247
#7 21.89 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Oct-27 17:43:26.455247
#7 21.89 Unpacking binutils (2.40-2) ...
2025-Oct-27 17:43:26.455247
#7 21.93 Selecting previously unselected package libisl23:amd64.
2025-Oct-27 17:43:26.455247
#7 21.94 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Oct-27 17:43:26.455247
#7 21.94 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 17:43:26.455247
#7 22.05 Selecting previously unselected package libmpfr6:amd64.
2025-Oct-27 17:43:26.593914
#7 22.05 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Oct-27 17:43:26.593914
#7 22.06 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 17:43:26.593914
#7 22.14 Selecting previously unselected package libmpc3:amd64.
2025-Oct-27 17:43:26.593914
#7 22.14 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Oct-27 17:43:26.593914
#7 22.14 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 17:43:26.593914
#7 22.19 Selecting previously unselected package cpp-12.
2025-Oct-27 17:43:26.750194
#7 22.19 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:26.750194
#7 22.19 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:27.458651
#7 23.05 Selecting previously unselected package cpp.
2025-Oct-27 17:43:27.643825
#7 23.06 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 17:43:27.643825
#7 23.06 Unpacking cpp (4:12.2.0-3) ...
2025-Oct-27 17:43:27.643825
#7 23.08 Selecting previously unselected package fonts-dejavu-core.
2025-Oct-27 17:43:27.643825
#7 23.09 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Oct-27 17:43:27.643825
#7 23.09 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Oct-27 17:43:27.650248
#7 23.24 Selecting previously unselected package fontconfig-config.
2025-Oct-27 17:43:27.797369
#7 23.24 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Oct-27 17:43:27.834759
#7 23.43 Unpacking fontconfig-config (2.14.1-4) ...
2025-Oct-27 17:43:27.934910
#7 23.48 Selecting previously unselected package libcc1-0:amd64.
2025-Oct-27 17:43:27.934910
#7 23.49 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:27.934910
#7 23.49 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:27.934910
#7 23.53 Selecting previously unselected package libgomp1:amd64.
2025-Oct-27 17:43:28.062667
#7 23.53 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.062667
#7 23.54 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.062667
#7 23.59 Selecting previously unselected package libitm1:amd64.
2025-Oct-27 17:43:28.062667
#7 23.59 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.062667
#7 23.59 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.062667
#7 23.62 Selecting previously unselected package libatomic1:amd64.
2025-Oct-27 17:43:28.062667
#7 23.62 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.062667
#7 23.63 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.062667
#7 23.66 Selecting previously unselected package libasan8:amd64.
2025-Oct-27 17:43:28.217613
#7 23.66 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.217613
#7 23.66 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.331435
#7 23.93 Selecting previously unselected package liblsan0:amd64.
2025-Oct-27 17:43:28.466459
#7 23.93 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.466459
#7 23.93 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.466459
#7 24.06 Selecting previously unselected package libtsan2:amd64.
2025-Oct-27 17:43:28.625050
#7 24.07 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.625050
#7 24.07 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.758587
#7 24.35 Selecting previously unselected package libubsan1:amd64.
2025-Oct-27 17:43:28.896627
#7 24.36 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:28.896627
#7 24.36 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:28.896627
#7 24.49 Selecting previously unselected package libquadmath0:amd64.
2025-Oct-27 17:43:29.101823
#7 24.49 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:29.101823
#7 24.50 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:29.101823
#7 24.54 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Oct-27 17:43:29.101823
#7 24.54 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:29.101823
#7 24.55 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:29.282786
#7 24.88 Selecting previously unselected package gcc-12.
2025-Oct-27 17:43:29.439624
#7 24.88 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:29.439624
#7 24.88 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:30.390837
#7 25.99 Selecting previously unselected package gcc.
2025-Oct-27 17:43:30.621446
#7 25.99 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 17:43:30.621446
#7 25.99 Unpacking gcc (4:12.2.0-3) ...
2025-Oct-27 17:43:30.621446
#7 26.02 Selecting previously unselected package libc-dev-bin.
2025-Oct-27 17:43:30.621446
#7 26.02 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 17:43:30.621446
#7 26.03 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 17:43:30.621446
#7 26.06 Selecting previously unselected package linux-libc-dev:amd64.
2025-Oct-27 17:43:30.621446
#7 26.06 Preparing to unpack .../33-linux-libc-dev_6.1.153-1_amd64.deb ...
2025-Oct-27 17:43:30.621446
#7 26.07 Unpacking linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 17:43:30.701241
#7 26.30 Selecting previously unselected package libcrypt-dev:amd64.
2025-Oct-27 17:43:30.809244
#7 26.30 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Oct-27 17:43:30.809244
#7 26.31 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 17:43:30.809244
#7 26.36 Selecting previously unselected package libtirpc-dev:amd64.
2025-Oct-27 17:43:30.809244
#7 26.36 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 17:43:30.809244
#7 26.36 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 17:43:30.809244
#7 26.41 Selecting previously unselected package libnsl-dev:amd64.
2025-Oct-27 17:43:31.046727
#7 26.41 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Oct-27 17:43:31.046727
#7 26.41 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 17:43:31.046727
#7 26.44 Selecting previously unselected package rpcsvc-proto.
2025-Oct-27 17:43:31.046727
#7 26.45 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Oct-27 17:43:31.046727
#7 26.45 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 17:43:31.046727
#7 26.49 Selecting previously unselected package libc6-dev:amd64.
2025-Oct-27 17:43:31.046727
#7 26.49 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 17:43:31.046727
#7 26.49 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 17:43:31.202144
#7 26.80 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Oct-27 17:43:31.357694
#7 26.80 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:31.357694
#7 26.80 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:31.543237
#7 27.14 Selecting previously unselected package g++-12.
2025-Oct-27 17:43:31.699232
#7 27.14 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 17:43:31.699232
#7 27.14 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:32.540413
#7 28.14 Selecting previously unselected package g++.
2025-Oct-27 17:43:32.670287
#7 28.14 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 17:43:32.670287
#7 28.14 Unpacking g++ (4:12.2.0-3) ...
2025-Oct-27 17:43:32.670287
#7 28.17 Selecting previously unselected package libabsl20220623:amd64.
2025-Oct-27 17:43:32.670287
#7 28.18 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Oct-27 17:43:32.670287
#7 28.18 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 17:43:32.670287
#7 28.27 Selecting previously unselected package libaom3:amd64.
2025-Oct-27 17:43:32.827200
#7 28.27 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Oct-27 17:43:32.827200
#7 28.27 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 17:43:32.938347
#7 28.53 Selecting previously unselected package libdav1d6:amd64.
2025-Oct-27 17:43:33.122294
#7 28.54 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Oct-27 17:43:33.122294
#7 28.54 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 17:43:33.122294
#7 28.62 Selecting previously unselected package libgav1-1:amd64.
2025-Oct-27 17:43:33.122294
#7 28.63 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Oct-27 17:43:33.122294
#7 28.63 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 17:43:33.122294
#7 28.72 Selecting previously unselected package librav1e0:amd64.
2025-Oct-27 17:43:33.263838
#7 28.72 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Oct-27 17:43:33.263838
#7 28.72 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 17:43:33.263838
#7 28.86 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Oct-27 17:43:33.420591
#7 28.86 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Oct-27 17:43:33.420591
#7 28.87 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 17:43:33.533438
#7 29.13 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Oct-27 17:43:33.644396
#7 29.13 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Oct-27 17:43:33.644396
#7 29.13 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 17:43:33.644396
#7 29.18 Selecting previously unselected package libyuv0:amd64.
2025-Oct-27 17:43:33.644396
#7 29.18 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Oct-27 17:43:33.644396
#7 29.18 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 17:43:33.644396
#7 29.24 Selecting previously unselected package libavif15:amd64.
2025-Oct-27 17:43:33.763983
#7 29.24 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Oct-27 17:43:33.763983
#7 29.25 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 17:43:33.763983
#7 29.29 Selecting previously unselected package libbrotli1:amd64.
2025-Oct-27 17:43:33.763983
#7 29.30 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Oct-27 17:43:33.763983
#7 29.30 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 17:43:33.763983
#7 29.36 Selecting previously unselected package libbsd0:amd64.
2025-Oct-27 17:43:33.868657
#7 29.36 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Oct-27 17:43:33.868657
#7 29.36 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 17:43:33.868657
#7 29.41 Selecting previously unselected package libpng16-16:amd64.
2025-Oct-27 17:43:33.868657
#7 29.41 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Oct-27 17:43:33.868657
#7 29.41 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 17:43:33.868657
#7 29.46 Selecting previously unselected package libfreetype6:amd64.
2025-Oct-27 17:43:34.002423
#7 29.47 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Oct-27 17:43:34.002423
#7 29.47 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 17:43:34.002423
#7 29.54 Selecting previously unselected package libfontconfig1:amd64.
2025-Oct-27 17:43:34.002423
#7 29.54 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Oct-27 17:43:34.002423
#7 29.54 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 17:43:34.002423
#7 29.60 Selecting previously unselected package libde265-0:amd64.
2025-Oct-27 17:43:34.104348
#7 29.60 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Oct-27 17:43:34.104348
#7 29.60 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 17:43:34.104348
#7 29.66 Selecting previously unselected package libnuma1:amd64.
2025-Oct-27 17:43:34.104348
#7 29.66 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Oct-27 17:43:34.104348
#7 29.67 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 17:43:34.104348
#7 29.70 Selecting previously unselected package libx265-199:amd64.
2025-Oct-27 17:43:34.263862
#7 29.70 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Oct-27 17:43:34.263862
#7 29.71 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 17:43:34.294149
#7 29.89 Selecting previously unselected package libheif1:amd64.
2025-Oct-27 17:43:34.397589
#7 29.89 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Oct-27 17:43:34.397589
#7 29.89 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 17:43:34.397589
#7 29.95 Selecting previously unselected package libdeflate0:amd64.
2025-Oct-27 17:43:34.397589
#7 29.95 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Oct-27 17:43:34.397589
#7 29.95 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 17:43:34.397589
#7 29.99 Selecting previously unselected package libjbig0:amd64.
2025-Oct-27 17:43:34.397589
#7 29.99 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Oct-27 17:43:34.498145
#7 30.00 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 17:43:34.498145
#7 30.03 Selecting previously unselected package liblerc4:amd64.
2025-Oct-27 17:43:34.498145
#7 30.03 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Oct-27 17:43:34.498145
#7 30.04 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 17:43:34.498145
#7 30.09 Selecting previously unselected package libwebp7:amd64.
2025-Oct-27 17:43:34.629444
#7 30.10 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Oct-27 17:43:34.629444
#7 30.10 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 17:43:34.629444
#7 30.16 Selecting previously unselected package libtiff6:amd64.
2025-Oct-27 17:43:34.629444
#7 30.17 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Oct-27 17:43:34.629444
#7 30.17 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 17:43:34.629444
#7 30.22 Selecting previously unselected package libxau6:amd64.
2025-Oct-27 17:43:34.730013
#7 30.23 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Oct-27 17:43:34.730013
#7 30.23 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 17:43:34.730013
#7 30.27 Selecting previously unselected package libxdmcp6:amd64.
2025-Oct-27 17:43:34.730013
#7 30.27 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Oct-27 17:43:34.730013
#7 30.27 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 17:43:34.730013
#7 30.32 Selecting previously unselected package libxcb1:amd64.
2025-Oct-27 17:43:34.730013
#7 30.33 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Oct-27 17:43:34.849782
#7 30.33 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Oct-27 17:43:34.849782
#7 30.36 Selecting previously unselected package libx11-data.
2025-Oct-27 17:43:34.849782
#7 30.37 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Oct-27 17:43:34.849782
#7 30.37 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 17:43:34.849782
#7 30.45 Selecting previously unselected package libx11-6:amd64.
2025-Oct-27 17:43:34.961484
#7 30.45 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Oct-27 17:43:34.961484
#7 30.45 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 17:43:34.961484
#7 30.56 Selecting previously unselected package libxpm4:amd64.
2025-Oct-27 17:43:35.062743
#7 30.56 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Oct-27 17:43:35.062743
#7 30.56 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 17:43:35.062743
#7 30.61 Selecting previously unselected package libgd3:amd64.
2025-Oct-27 17:43:35.062743
#7 30.61 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Oct-27 17:43:35.062743
#7 30.62 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 17:43:35.062743
#7 30.66 Selecting previously unselected package libc-devtools.
2025-Oct-27 17:43:35.238778
#7 30.66 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 17:43:35.238778
#7 30.67 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 17:43:35.238778
#7 30.71 Selecting previously unselected package libgpm2:amd64.
2025-Oct-27 17:43:35.238778
#7 30.71 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Oct-27 17:43:35.238778
#7 30.71 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 17:43:35.238778
#7 30.75 Selecting previously unselected package make.
2025-Oct-27 17:43:35.238778
#7 30.75 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Oct-27 17:43:35.238778
#7 30.75 Unpacking make (4.3-4.1) ...
2025-Oct-27 17:43:35.238778
#7 30.83 Selecting previously unselected package manpages-dev.
2025-Oct-27 17:43:35.395437
#7 30.84 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Oct-27 17:43:35.395437
#7 30.84 Unpacking manpages-dev (6.03-2) ...
2025-Oct-27 17:43:35.551604
#7 31.15 Setting up media-types (10.0.0) ...
2025-Oct-27 17:43:35.653468
#7 31.16 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 17:43:35.653468
#7 31.17 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 17:43:35.653468
#7 31.18 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 17:43:35.653468
#7 31.18 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 17:43:35.653468
#7 31.19 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 17:43:35.653468
#7 31.20 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 17:43:35.653468
#7 31.20 Setting up manpages (6.03-2) ...
2025-Oct-27 17:43:35.653468
#7 31.21 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 17:43:35.653468
#7 31.22 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 17:43:35.653468
#7 31.22 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 17:43:35.653468
#7 31.23 Setting up binutils-common:amd64 (2.40-2) ...
2025-Oct-27 17:43:35.653468
#7 31.24 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 17:43:35.653468
#7 31.24 Setting up linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 17:43:35.653468
#7 31.25 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 17:43:35.756659
#7 31.25 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:35.756659
#7 31.26 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 17:43:35.756659
#7 31.27 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.756659
#7 31.28 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 17:43:35.756659
#7 31.28 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 17:43:35.756659
#7 31.29 Setting up libjansson4:amd64 (2.14-2) ...
2025-Oct-27 17:43:35.756659
#7 31.30 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:35.756659
#7 31.30 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 17:43:35.756659
#7 31.31 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 17:43:35.756659
#7 31.32 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 17:43:35.756659
#7 31.32 Setting up make (4.3-4.1) ...
2025-Oct-27 17:43:35.756659
#7 31.33 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 17:43:35.756659
#7 31.34 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.756659
#7 31.35 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 17:43:35.756659
#7 31.35 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 17:43:35.864170
#7 31.36 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.864170
#7 31.37 Setting up fonts-dejavu-core (2.37-6) ...
2025-Oct-27 17:43:35.864170
#7 31.41 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 17:43:35.864170
#7 31.41 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 17:43:35.864170
#7 31.42 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:35.864170
#7 31.42 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 17:43:35.864170
#7 31.43 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 17:43:35.864170
#7 31.43 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.864170
#7 31.44 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 17:43:35.864170
#7 31.45 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 17:43:35.864170
#7 31.46 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 17:43:35.969983
#7 31.47 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.969983
#7 31.47 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:35.969983
#7 31.48 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.969983
#7 31.49 Setting up libbinutils:amd64 (2.40-2) ...
2025-Oct-27 17:43:35.969983
#7 31.49 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 17:43:35.969983
#7 31.50 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 17:43:35.969983
#7 31.51 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 17:43:35.969983
#7 31.52 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 17:43:35.969983
#7 31.53 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 17:43:35.969983
#7 31.54 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 17:43:35.969983
#7 31.55 Setting up readline-common (8.2-1.3) ...
2025-Oct-27 17:43:35.969983
#7 31.56 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:35.969983
#7 31.57 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:36.158891
#7 31.58 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:36.158891
#7 31.59 Setting up libctf0:amd64 (2.40-2) ...
2025-Oct-27 17:43:36.158891
#7 31.60 Setting up manpages-dev (6.03-2) ...
2025-Oct-27 17:43:36.158891
#7 31.61 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 17:43:36.158891
#7 31.62 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:36.158891
#7 31.63 Setting up libxcb1:amd64 (1.15-1) ...
2025-Oct-27 17:43:36.158891
#7 31.64 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 17:43:36.158891
#7 31.64 Setting up fontconfig-config (2.14.1-4) ...
2025-Oct-27 17:43:36.158891
#7 31.75 debconf: unable to initialize frontend: Dialog
2025-Oct-27 17:43:36.158891
#7 31.75 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 17:43:36.158891
#7 31.75 debconf: falling back to frontend: Readline
2025-Oct-27 17:43:36.309890
#7 31.75 debconf: unable to initialize frontend: Readline
2025-Oct-27 17:43:36.309890
#7 31.75 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 17:43:36.309890
#7 31.75 debconf: falling back to frontend: Teletype
2025-Oct-27 17:43:36.426498
#7 32.02 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 17:43:36.575725
#7 32.03 Setting up ca-certificates (20230311+deb12u1) ...
2025-Oct-27 17:43:36.575725
#7 32.17 debconf: unable to initialize frontend: Dialog
2025-Oct-27 17:43:36.575725
#7 32.17 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 17:43:36.575725
#7 32.17 debconf: falling back to frontend: Readline
2025-Oct-27 17:43:36.727452
#7 32.17 debconf: unable to initialize frontend: Readline
2025-Oct-27 17:43:36.727452
#7 32.17 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 17:43:36.727452
#7 32.17 debconf: falling back to frontend: Teletype
2025-Oct-27 17:43:37.313327
#7 32.91 Updating certificates in /etc/ssl/certs...
2025-Oct-27 17:43:38.367225
#7 33.96 142 added, 0 removed; done.
2025-Oct-27 17:43:38.470346
#7 34.00 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 17:43:38.470346
#7 34.00 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 17:43:38.470346
#7 34.01 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:38.470346
#7 34.02 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 17:43:38.470346
#7 34.03 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 17:43:38.470346
#7 34.03 Setting up cpp (4:12.2.0-3) ...
2025-Oct-27 17:43:38.470346
#7 34.05 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 17:43:38.470346
#7 34.06 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 17:43:38.470346
#7 34.07 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 17:43:38.590966
#7 34.07 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 17:43:38.590966
#7 34.08 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 17:43:38.590966
#7 34.09 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 17:43:38.590966
#7 34.09 Setting up binutils (2.40-2) ...
2025-Oct-27 17:43:38.590966
#7 34.10 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 17:43:38.590966
#7 34.12 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:38.590966
#7 34.13 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 17:43:38.590966
#7 34.14 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 17:43:38.590966
#7 34.15 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 17:43:38.590966
#7 34.15 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:38.590966
#7 34.16 Setting up gcc (4:12.2.0-3) ...
2025-Oct-27 17:43:38.590966
#7 34.19 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 17:43:38.767427
#7 34.19 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 17:43:38.767427
#7 34.20 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 17:43:38.767427
#7 34.21 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 17:43:39.626745
#7 35.22 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:39.772842
#7 35.23 Setting up python3 (3.11.2-1+b1) ...
2025-Oct-27 17:43:39.772842
#7 35.24 running python rtupdate hooks for python3.11...
2025-Oct-27 17:43:39.772842
#7 35.24 running python post-rtupdate hooks for python3.11...
2025-Oct-27 17:43:39.772842
#7 35.37 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 17:43:39.980259
#7 35.38 Setting up g++ (4:12.2.0-3) ...
2025-Oct-27 17:43:39.980259
#7 35.38 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Oct-27 17:43:39.980259
#7 35.39 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Oct-27 17:43:39.980259
#7 35.42 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Oct-27 17:43:39.980259
#7 35.42 Updating certificates in /etc/ssl/certs...
2025-Oct-27 17:43:40.608515
#7 36.20 0 added, 0 removed; done.
2025-Oct-27 17:43:40.608515
#7 36.20 Running hooks in /etc/ca-certificates/update.d...
2025-Oct-27 17:43:40.761748
#7 36.21 done.
2025-Oct-27 17:43:40.794147
#7 DONE 36.4s
2025-Oct-27 17:43:41.037395
#8 [ 4/10] COPY package*.json ./
2025-Oct-27 17:43:41.037395
#8 DONE 0.0s
2025-Oct-27 17:43:41.037395
2025-Oct-27 17:43:41.037395
#9 [ 5/10] COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 17:43:41.037395
#9 DONE 0.0s
2025-Oct-27 17:43:41.037395
2025-Oct-27 17:43:41.037395
#10 [ 6/10] COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 17:43:41.037395
#10 DONE 0.0s
2025-Oct-27 17:43:41.037395
2025-Oct-27 17:43:41.037395
#11 [ 7/10] RUN npm ci --include=dev
2025-Oct-27 17:44:16.411396
#11 35.52
2025-Oct-27 17:44:16.411396
#11 35.52 added 662 packages, and audited 665 packages in 35s
2025-Oct-27 17:44:16.411396
#11 35.52
2025-Oct-27 17:44:16.411396
#11 35.52 175 packages are looking for funding
2025-Oct-27 17:44:16.411396
#11 35.52   run `npm fund` for details
2025-Oct-27 17:44:16.564979
#11 35.53
2025-Oct-27 17:44:16.564979
#11 35.53 2 moderate severity vulnerabilities
2025-Oct-27 17:44:16.564979
#11 35.53
2025-Oct-27 17:44:16.564979
#11 35.53 To address all issues, run:
2025-Oct-27 17:44:16.564979
#11 35.53   npm audit fix
2025-Oct-27 17:44:16.564979
#11 35.53
2025-Oct-27 17:44:16.564979
#11 35.53 Run `npm audit` for details.
2025-Oct-27 17:44:16.564979
#11 35.53 npm notice
2025-Oct-27 17:44:16.564979
#11 35.53 npm notice New major version of npm available! 10.9.4 -> 11.6.2
2025-Oct-27 17:44:16.564979
#11 35.53 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.2
2025-Oct-27 17:44:16.564979
#11 35.53 npm notice To update run: npm install -g npm@11.6.2
2025-Oct-27 17:44:16.564979
#11 35.53 npm notice
2025-Oct-27 17:44:16.982941
#11 DONE 36.1s
2025-Oct-27 17:44:17.219988
#12 [ 8/10] COPY . .
2025-Oct-27 17:44:17.219988
#12 DONE 0.1s
2025-Oct-27 17:44:17.219988
2025-Oct-27 17:44:17.219988
#13 [ 9/10] RUN npm run build
2025-Oct-27 17:44:17.339955
#13 0.271
2025-Oct-27 17:44:17.339955
#13 0.271 > renting-management-app@1.0.0 build
2025-Oct-27 17:44:17.339955
#13 0.271 > npm run build:frontend && npm run build:backend
2025-Oct-27 17:44:17.339955
#13 0.271
2025-Oct-27 17:44:17.539301
#13 0.470
2025-Oct-27 17:44:17.539301
#13 0.470 > renting-management-app@1.0.0 build:frontend
2025-Oct-27 17:44:17.539301
#13 0.470 > cd apps/frontend && npm run build
2025-Oct-27 17:44:17.539301
#13 0.470
2025-Oct-27 17:44:17.743031
#13 0.671
2025-Oct-27 17:44:17.743031
#13 0.671 > frontend@0.1.0 build
2025-Oct-27 17:44:17.743031
#13 0.671 > next build --turbopack
2025-Oct-27 17:44:17.743031
#13 0.671
2025-Oct-27 17:44:18.963710
#13 1.893 Attention: Next.js now collects completely anonymous telemetry regarding usage.
2025-Oct-27 17:44:19.153786
#13 1.894 This information is used to shape Next.js' roadmap and prioritize features.
2025-Oct-27 17:44:19.153786
#13 1.894 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
2025-Oct-27 17:44:19.153786
#13 1.894 https://nextjs.org/telemetry
2025-Oct-27 17:44:19.153786
#13 1.894
2025-Oct-27 17:44:19.153786
#13 1.988    ▲ Next.js 15.5.4 (Turbopack)
2025-Oct-27 17:44:19.153786
#13 1.988
2025-Oct-27 17:44:19.153786
#13 2.085    Creating an optimized production build ...
2025-Oct-27 17:44:23.766326
#13 6.695 (node:91) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///app/apps/frontend/postcss.config.js is not specified and it doesn't parse as CommonJS.
2025-Oct-27 17:44:23.766326
#13 6.695 Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
2025-Oct-27 17:44:23.766326
#13 6.695 To eliminate this warning, add "type": "module" to /app/apps/frontend/package.json.
2025-Oct-27 17:44:23.766326
#13 6.695 (Use `node --trace-warnings ...` to show where the warning was created)
2025-Oct-27 17:44:36.637375
#13 19.57  ✓ Finished writing to disk in 31ms
2025-Oct-27 17:44:36.841580
#13 19.61  ✓ Compiled successfully in 16.6s
2025-Oct-27 17:44:36.841580
#13 19.62    Linting and checking validity of types ...
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/app/buildings/[id]/page.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 7:20  Warning: 'Floor' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 32:56  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 153:49  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 158:52  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 163:40  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 173:9  Warning: 'handleAddRenter' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 179:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/app/payments/enhanced/page.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 18:3  Warning: 'Users' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 27:29  Warning: 'CardDescription' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 138:25  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 139:25  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 153:9  Warning: 'togglePaymentExpansion' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 432:55  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 448:114  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/app/payments/page.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 11:3  Warning: 'Plus' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 20:26  Warning: 'parseCurrency' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 150:9  Warning: 'handleGenerateAllLeasePayments' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 293:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 305:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 600:56  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 601:55  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 646:67  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 650:89  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 767:63  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 783:43  Warning: 'index' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 784:54  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 785:53  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 863:61  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 866:85  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 886:61  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 1178:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 1180:82  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/app/renters/page.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 45:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 229:29  Warning: Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/BuildingCreationWizard.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 4:13  Warning: 'ChevronLeft' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 4:26  Warning: 'ChevronRight' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 4:40  Warning: 'Save' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 36:59  Warning: 'onSuccess' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/BuildingOverview.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 7:3  Warning: 'Users' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 13:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 15:3  Warning: 'Filter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 26:11  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 211:41  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/BuildingSettingsModal.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 4:30  Warning: 'MapPin' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/BuildingStatsBar.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 9:3  Warning: 'TrendingUp' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/EmptyState.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 21:38  Warning: 'onCreateBuilding' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/FloorAccordion.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 24:10  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 25:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 33:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 36:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 37:23  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 38:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 39:26  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 39:38  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 40:29  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 40:41  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 41:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 42:24  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/FloorNavigationSidebar.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 22:10  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 23:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39
2025-Oct-27 17:44:44.457159
#13 27.39 ./src/components/building/InteractiveUnitCard.tsx
2025-Oct-27 17:44:44.457159
#13 27.39 16:16  Warning: 'Renter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 16:24  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 23:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 27:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 28:42  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 29:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.457159
#13 27.39 39:3  Warning: 'onManageLease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 40:3  Warning: 'onPaymentRecords' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.457159
#13 27.39 41:3  Warning: 'onRenterDetails' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 42:3  Warning: 'onAddRenter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/RenterSelectionModal.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 167:29  Warning: Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/UnifiedBuildingView.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 6:3  Warning: 'Building2' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 7:3  Warning: 'Users' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 9:3  Warning: 'DollarSign' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 10:3  Warning: 'TrendingUp' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 12:3  Warning: 'Filter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 13:3  Warning: 'Settings' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 14:3  Warning: 'RefreshCw' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 15:3  Warning: 'Plus' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 39:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 40:42  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 41:30  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/UnitCard.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 9:3  Warning: 'Mail' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 14:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 17:16  Warning: 'Renter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 17:24  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 39:11  Warning: 'leases' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/UnitDetailsModal.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 10:3  Warning: 'Calendar' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 11:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/UnitHoverTooltip.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 13:3  Warning: 'AlertCircle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/wizard/BuildingReviewStep.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 12:3  Warning: 'DollarSign' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 21:35  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 24:10  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 53:9  Warning: 'formatCurrency' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/wizard/FloorConfigurationStep.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 27:35  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 33:3  Warning: 'updateFloors' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 38:3  Warning: 'validateStep' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 242:55  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/wizard/UnitConfigurationStep.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 8:3  Warning: 'Copy' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 9:3  Warning: 'Settings' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 12:3  Warning: 'Hash' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 13:3  Warning: 'Type' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 24:38  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 29:35  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 40:3  Warning: 'validateStep' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 41:3  Warning: 'setErrors' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 274:64  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/building/wizard/WizardProgress.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 4:23  Warning: 'Circle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/forms/LeaseForm.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 7:72  Warning: 'Renter' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 7:80  Warning: 'Building' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 7:90  Warning: 'Floor' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 98:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 130:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/forms/RenterForm.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 5:32  Warning: 'Mail' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 5:56  Warning: 'AlertTriangle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 48:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 65:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/layout/AdminNavigation.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 22:9  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/lease/ContractViewer.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 3:20  Warning: 'useEffect' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 5:29  Warning: 'FileText' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 5:51  Warning: 'Calendar' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 5:61  Warning: 'DollarSign' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 17:22  Warning: 'setIsPrinting' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/payments/CarryoverHistory.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 16:30  Warning: 'CarryoverHistoryType' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/payments/FIFOPaymentModal.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 3:27  Warning: 'useEffect' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 8:3  Warning: 'CheckCircle' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 9:3  Warning: 'Clock' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 13:3  Warning: 'ArrowRight' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 16:29  Warning: 'CardDescription' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 21:10  Warning: 'Payment' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 35:3  Warning: 'renterName' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 67:71  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 68:60  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 89:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 110:9  Warning: 'formatDate' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/payments/ReceiptTemplate.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 250:65  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 285:89  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 310:66  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/ui/UnifiedLoadingSystem.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 223:9  Warning: 'config' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/ui/formatted-currency-input.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 18:46  Warning: 'min' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 18:51  Warning: 'step' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/ui/professional-number-input.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 18:3  Warning: 'currency' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 19:3  Warning: 'showCurrency' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 24:10  Warning: 'isFocused' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 32:6  Warning: React Hook useEffect has a missing dependency: 'displayValue'. Either include it or remove the dependency array.  react-hooks/exhaustive-deps
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/components/ui/profile-picture-upload.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 136:13  Warning: Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/hooks/useBuildingWizard.ts
2025-Oct-27 17:44:44.468528
#13 27.39 4:10  Warning: 'UNIT_TYPES' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/hooks/useConfirm.ts
2025-Oct-27 17:44:44.468528
#13 27.39 35:6  Warning: React Hook useCallback has a missing dependency: 'state'. Either include it or remove the dependency array.  react-hooks/exhaustive-deps
2025-Oct-27 17:44:44.468528
#13 27.39 40:6  Warning: React Hook useCallback has a missing dependency: 'state'. Either include it or remove the dependency array.  react-hooks/exhaustive-deps
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/hooks/useUnitLease.ts
2025-Oct-27 17:44:44.468528
#13 27.39 3:10  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/lib/api.ts
2025-Oct-27 17:44:44.468528
#13 27.39 306:40  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 307:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 315:39  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 316:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 324:53  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 325:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 339:57  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 365:64  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 366:49  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 437:64  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 442:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 465:51  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 472:21  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 482:61  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 483:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 528:48  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/providers/query-provider.tsx
2025-Oct-27 17:44:44.468528
#13 27.39 13:36  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/types/index.ts
2025-Oct-27 17:44:44.468528
#13 27.39 144:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-27 17:44:44.468528
#13 27.39 155:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-27 17:44:44.468528
#13 27.39 175:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-27 17:44:44.468528
#13 27.39 178:34  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 243:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-27 17:44:44.468528
#13 27.39 263:18  Warning: An interface declaring no members is equivalent to its supertype.  @typescript-eslint/no-empty-object-type
2025-Oct-27 17:44:44.468528
#13 27.39 370:20  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 371:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 372:20  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 373:22  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 397:17  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/utils/buildingHelpers.ts
2025-Oct-27 17:44:44.468528
#13 27.39 1:33  Warning: 'Lease' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 1:40  Warning: 'Payment' is defined but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39 29:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 75:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 120:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 175:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 178:17  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 179:17  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39 214:18  Warning: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 ./src/utils/formatters.ts
2025-Oct-27 17:44:44.468528
#13 27.39 58:9  Warning: 'commasBeforeCursor' is assigned a value but never used.  @typescript-eslint/no-unused-vars
2025-Oct-27 17:44:44.468528
#13 27.39
2025-Oct-27 17:44:44.468528
#13 27.39 info  - Need to disable some ESLint rules? Learn more here: https://nextjs.org/docs/app/api-reference/config/eslint#disabling-rules
2025-Oct-27 17:44:48.295814
#13 31.23    Collecting page data ...
2025-Oct-27 17:44:49.335626
#13 32.27    Generating static pages (0/9) ...
2025-Oct-27 17:44:50.495817
#13 33.42    Generating static pages (2/9)
2025-Oct-27 17:44:50.508474
#13 33.42    Generating static pages (4/9)
2025-Oct-27 17:44:50.508474
#13 33.42    Generating static pages (6/9)
2025-Oct-27 17:44:50.711131
#13 33.49  ✓ Generating static pages (9/9)
2025-Oct-27 17:44:50.981315
#13 33.91    Finalizing page optimization ...
2025-Oct-27 17:44:50.981315
#13 33.91    Collecting build traces ...
2025-Oct-27 17:45:01.990521
#13 44.92
2025-Oct-27 17:45:02.147221
#13 44.93 Route (app)                         Size  First Load JS
2025-Oct-27 17:45:02.147221
#13 44.93 ┌ ○ /                            44.8 kB         178 kB
2025-Oct-27 17:45:02.147221
#13 44.93 ├ ○ /_not-found                      0 B         134 kB
2025-Oct-27 17:45:02.147221
#13 44.93 ├ ○ /buildings                   92.9 kB         226 kB
2025-Oct-27 17:45:02.147221
#13 44.93 ├ ƒ /buildings/[id]              61.8 kB         195 kB
2025-Oct-27 17:45:02.147221
#13 44.93 ├ ○ /payments                    62.6 kB         196 kB
2025-Oct-27 17:45:02.147221
#13 44.93 ├ ○ /payments/enhanced           57.3 kB         191 kB
2025-Oct-27 17:45:02.147221
#13 44.93 └ ○ /renters                     64.9 kB         199 kB
2025-Oct-27 17:45:02.147221
#13 44.93 + First Load JS shared by all     154 kB
2025-Oct-27 17:45:02.147221
#13 44.93   ├ chunks/196b449e012375ef.js   15.9 kB
2025-Oct-27 17:45:02.147221
#13 44.93   ├ chunks/27809a94736612ee.js   17.2 kB
2025-Oct-27 17:45:02.147221
#13 44.93   ├ chunks/6cd2aa1745317abf.js   59.2 kB
2025-Oct-27 17:45:02.147221
#13 44.93   ├ chunks/743ef0792dd30de1.js   20.6 kB
2025-Oct-27 17:45:02.147221
#13 44.93   ├ chunks/637dbdb7c406ae2a.css  19.6 kB
2025-Oct-27 17:45:02.147221
#13 44.93   └ other shared chunks (total)  21.4 kB
2025-Oct-27 17:45:02.147221
#13 44.93
2025-Oct-27 17:45:02.147221
#13 44.93
2025-Oct-27 17:45:02.147221
#13 44.93 ○  (Static)   prerendered as static content
2025-Oct-27 17:45:02.147221
#13 44.93 ƒ  (Dynamic)  server-rendered on demand
2025-Oct-27 17:45:02.147221
#13 44.93
2025-Oct-27 17:45:02.341755
#13 45.27
2025-Oct-27 17:45:02.341755
#13 45.27 > renting-management-app@1.0.0 build:backend
2025-Oct-27 17:45:02.341755
#13 45.27 > cd apps/backend && npm run build
2025-Oct-27 17:45:02.341755
#13 45.27
2025-Oct-27 17:45:02.569077
#13 45.50
2025-Oct-27 17:45:02.569077
#13 45.50 > backend@1.0.0 build
2025-Oct-27 17:45:02.569077
#13 45.50 > tsc
2025-Oct-27 17:45:02.569077
#13 45.50
2025-Oct-27 17:45:07.720001
#13 DONE 50.6s
2025-Oct-27 17:45:07.844920
2025-Oct-27 17:45:07.854009
#14 [10/10] RUN chmod +x start.sh
2025-Oct-27 17:45:07.854009
#14 DONE 0.1s
2025-Oct-27 17:45:08.001562
#15 exporting to image
2025-Oct-27 17:45:08.001562
#15 exporting layers
2025-Oct-27 17:45:23.692389
#15 exporting layers 15.8s done
2025-Oct-27 17:45:23.767794
#15 writing image sha256:a7af7b8f93003c460c5dc383483a2e142f8050252ff39a4054908db630427b68 0.0s done
2025-Oct-27 17:45:23.767794
#15 naming to docker.io/library/gk44cooo4skc0sogwsoog0c8:16fd6db01b63a97f56770bf4ae9ced74fd9b625e done
2025-Oct-27 17:45:23.767794
#15 DONE 15.9s
2025-Oct-27 17:45:23.801056
Building docker image completed.
2025-Oct-27 17:45:23.820915
----------------------------------------
2025-Oct-27 17:45:23.836707
Rolling update started.
2025-Oct-27 17:45:24.997592
[CMD]: docker exec z44csc0csgwkckowg04o08c8 bash -c 'SOURCE_COMMIT=16fd6db01b63a97f56770bf4ae9ced74fd9b625e COOLIFY_URL=https://admin.almalakya.sbs COOLIFY_FQDN=admin.almalakya.sbs COOLIFY_BRANCH=main COOLIFY_RESOURCE_UUID=gk44cooo4skc0sogwsoog0c8 COOLIFY_CONTAINER_NAME=gk44cooo4skc0sogwsoog0c8-174246081420  docker compose --project-name gk44cooo4skc0sogwsoog0c8 --project-directory /artifacts/z44csc0csgwkckowg04o08c8 -f /artifacts/z44csc0csgwkckowg04o08c8/docker-compose.yaml up --build -d'
2025-Oct-27 17:45:24.997592
time="2025-10-27T17:45:24Z" level=warning msg="Found orphan containers ([gk44cooo4skc0sogwsoog0c8-173344763495]) for this project. If you removed or renamed this service in your compose file, you can run this command with the --remove-orphans flag to clean it up."
2025-Oct-27 17:45:25.011050
Container gk44cooo4skc0sogwsoog0c8-174246081420  Creating
2025-Oct-27 17:45:25.046792
gk44cooo4skc0sogwsoog0c8-174246081420 Your kernel does not support memory swappiness capabilities or the cgroup is not mounted. Memory swappiness discarded.
2025-Oct-27 17:45:25.058852
Container gk44cooo4skc0sogwsoog0c8-174246081420  Created
2025-Oct-27 17:45:25.058852
Container gk44cooo4skc0sogwsoog0c8-174246081420  Starting
2025-Oct-27 17:45:25.367407
Container gk44cooo4skc0sogwsoog0c8-174246081420  Started
2025-Oct-27 17:45:25.393264
New container started.
2025-Oct-27 17:45:25.409242
Removing old containers.
2025-Oct-27 17:45:27.046827
[CMD]: docker stop --time=30 gk44cooo4skc0sogwsoog0c8-173344763495
2025-Oct-27 17:45:27.046827
gk44cooo4skc0sogwsoog0c8-173344763495
2025-Oct-27 17:45:27.542230
[CMD]: docker rm -f gk44cooo4skc0sogwsoog0c8-173344763495
2025-Oct-27 17:45:27.542230
gk44cooo4skc0sogwsoog0c8-173344763495
2025-Oct-27 17:45:27.556601
Rolling update completed.
2025-Oct-27 17:45:28.938993
Gracefully shutting down build container: z44csc0csgwkckowg04o08c8
2025-Oct-27 17:45:29.522048
[CMD]: docker stop --time=30 z44csc0csgwkckowg04o08c8
2025-Oct-27 17:45:29.522048
z44csc0csgwkckowg04o08c8
2025-Oct-27 17:45:30.028668
[CMD]: docker rm -f z44csc0csgwkckowg04o08c8
2025-Oct-27 17:45:30.028668
Error response from daemon: No such container: z44csc0csgwkckowg04o08c8