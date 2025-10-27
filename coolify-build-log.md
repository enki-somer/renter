2025-Oct-27 16:28:24.281148
Starting deployment of enki-somer/renter:main to localhost.
2025-Oct-27 16:28:24.576815
Preparing container with helper image: ghcr.io/coollabsio/coolify-helper:1.0.11.
2025-Oct-27 16:28:24.756734
[CMD]: docker stop --time=30 ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:28:24.756734
Error response from daemon: No such container: ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:28:24.915949
[CMD]: docker rm -f ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:28:24.915949
Error response from daemon: No such container: ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:28:25.107730
[CMD]: docker run -d --network coolify --name ukkwkosw80wwokgo04o0gcgs  --rm -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/coollabsio/coolify-helper:1.0.11
2025-Oct-27 16:28:25.107730
45927dfb8cf4bf9a2a988635f5799f8e159449b6cc530f5aa4eba6643d967957
2025-Oct-27 16:28:27.273760
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'GIT_SSH_COMMAND="ssh -o ConnectTimeout=30 -p 22 -o Port=22 -o LogLevel=ERROR -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git ls-remote https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git refs/heads/main'
2025-Oct-27 16:28:27.273760
394b6790855c78037b58adea9a27246f83d4c563	refs/heads/main
2025-Oct-27 16:28:27.537095
----------------------------------------
2025-Oct-27 16:28:27.546155
Importing enki-somer/renter:main (commit sha HEAD) to /artifacts/ukkwkosw80wwokgo04o0gcgs.
2025-Oct-27 16:28:27.754763
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'git clone --depth=1 --recurse-submodules --shallow-submodules -b 'main' 'https://x-access-token:<REDACTED>@github.com/enki-somer/renter.git' '/artifacts/ukkwkosw80wwokgo04o0gcgs' && cd /artifacts/ukkwkosw80wwokgo04o0gcgs && if [ -f .gitmodules ]; then git submodule sync && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git submodule update --init --recursive --depth=1; fi && cd /artifacts/ukkwkosw80wwokgo04o0gcgs && GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" git lfs pull'
2025-Oct-27 16:28:27.754763
Cloning into '/artifacts/ukkwkosw80wwokgo04o0gcgs'...
2025-Oct-27 16:28:29.227071
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'cd /artifacts/ukkwkosw80wwokgo04o0gcgs && git log -1 394b6790855c78037b58adea9a27246f83d4c563 --pretty=%B'
2025-Oct-27 16:28:29.227071
Create Dockerfile for Node.js application setup
2025-Oct-27 16:28:29.227071
2025-Oct-27 16:28:29.227071
This Dockerfile sets up a Node.js environment with necessary dependencies, copies application files, builds the application, and exposes ports for running the application.
2025-Oct-27 16:28:29.405565
Image not found (gk44cooo4skc0sogwsoog0c8:394b6790855c78037b58adea9a27246f83d4c563). Building new image.
2025-Oct-27 16:28:30.628600
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'cat /artifacts/ukkwkosw80wwokgo04o0gcgs/Dockerfile'
2025-Oct-27 16:28:30.628600
FROM node:22-slim
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Set working directory
2025-Oct-27 16:28:30.628600
WORKDIR /app
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Install dependencies needed for native modules
2025-Oct-27 16:28:30.628600
RUN apt-get update && apt-get install -y \
2025-Oct-27 16:28:30.628600
python3 \
2025-Oct-27 16:28:30.628600
make \
2025-Oct-27 16:28:30.628600
g++ \
2025-Oct-27 16:28:30.628600
&& rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Copy package files
2025-Oct-27 16:28:30.628600
COPY package*.json ./
2025-Oct-27 16:28:30.628600
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:28:30.628600
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Install root dependencies
2025-Oct-27 16:28:30.628600
RUN npm ci
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Copy application code
2025-Oct-27 16:28:30.628600
COPY . .
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Build the application
2025-Oct-27 16:28:30.628600
ARG NODE_ENV=production
2025-Oct-27 16:28:30.628600
ENV NODE_ENV=$NODE_ENV
2025-Oct-27 16:28:30.628600
RUN npm run build
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Expose port (adjust based on your needs)
2025-Oct-27 16:28:30.628600
EXPOSE 3000 5000
2025-Oct-27 16:28:30.628600
2025-Oct-27 16:28:30.628600
# Start command (will be overridden by Coolify)
2025-Oct-27 16:28:30.628600
CMD ["echo", "Configure start command in Coolify"]
2025-Oct-27 16:28:30.923821
----------------------------------------
2025-Oct-27 16:28:30.933022
⚠️ Build-time environment variable warning: NODE_ENV=production
2025-Oct-27 16:28:30.942825
Affects: Node.js/npm/yarn/bun/pnpm
2025-Oct-27 16:28:30.952574
Issue: Skips devDependencies installation which are often required for building (webpack, typescript, etc.)
2025-Oct-27 16:28:30.961491
Recommendation: Uncheck "Available at Buildtime" or use "development" during build
2025-Oct-27 16:28:30.969984
2025-Oct-27 16:28:30.978200
💡 Tips to resolve build issues:
2025-Oct-27 16:28:30.986274
1. Set these variables as "Runtime only" in the environment variables settings
2025-Oct-27 16:28:30.996049
2. Use different values for build-time (e.g., NODE_ENV=development for build)
2025-Oct-27 16:28:31.008176
3. Consider using multi-stage Docker builds to separate build and runtime environments
2025-Oct-27 16:28:31.232547
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'cat /artifacts/ukkwkosw80wwokgo04o0gcgs/Dockerfile'
2025-Oct-27 16:28:31.232547
FROM node:22-slim
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Set working directory
2025-Oct-27 16:28:31.232547
WORKDIR /app
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Install dependencies needed for native modules
2025-Oct-27 16:28:31.232547
RUN apt-get update && apt-get install -y \
2025-Oct-27 16:28:31.232547
python3 \
2025-Oct-27 16:28:31.232547
make \
2025-Oct-27 16:28:31.232547
g++ \
2025-Oct-27 16:28:31.232547
&& rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Copy package files
2025-Oct-27 16:28:31.232547
COPY package*.json ./
2025-Oct-27 16:28:31.232547
COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:28:31.232547
COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Install root dependencies
2025-Oct-27 16:28:31.232547
RUN npm ci
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Copy application code
2025-Oct-27 16:28:31.232547
COPY . .
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Build the application
2025-Oct-27 16:28:31.232547
ARG NODE_ENV=production
2025-Oct-27 16:28:31.232547
ENV NODE_ENV=$NODE_ENV
2025-Oct-27 16:28:31.232547
RUN npm run build
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Expose port (adjust based on your needs)
2025-Oct-27 16:28:31.232547
EXPOSE 3000 5000
2025-Oct-27 16:28:31.232547
2025-Oct-27 16:28:31.232547
# Start command (will be overridden by Coolify)
2025-Oct-27 16:28:31.232547
CMD ["echo", "Configure start command in Coolify"]
2025-Oct-27 16:28:31.650959
----------------------------------------
2025-Oct-27 16:28:31.662068
Building docker image started.
2025-Oct-27 16:28:31.672028
To check the current progress, click on Show Debug Logs.
2025-Oct-27 16:28:32.119386
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'cat /artifacts/build.sh'
2025-Oct-27 16:28:32.119386
docker build  --add-host coolify:10.0.1.5 --add-host coolify-db:10.0.1.2 --add-host coolify-realtime:10.0.1.3 --add-host coolify-redis:10.0.1.4 --network host -f /artifacts/ukkwkosw80wwokgo04o0gcgs/Dockerfile --build-arg SOURCE_COMMIT='394b6790855c78037b58adea9a27246f83d4c563' --build-arg DATABASE_URL='postgresql://salah:enki@localhost:5432/renterdb' --build-arg DB_HOST='localhost' --build-arg DB_NAME='renterdb' --build-arg DB_PASSWORD='enki' --build-arg DB_PORT='5432' --build-arg DB_USER='salah' --build-arg FRONTEND_URL='http://localhost:3000' --build-arg JWT_EXPIRES_IN='7d' --build-arg JWT_SECRET='your-super-secret-jwt-key-here' --build-arg NODE_ENV='production' --build-arg PORT='5000' --build-arg RATE_LIMIT_MAX_REQUESTS='100' --build-arg RATE_LIMIT_WINDOW_MS='900000' --build-arg WHATSAPP_API_TOKEN='' --build-arg WHATSAPP_PHONE_NUMBER_ID='' --build-arg COOLIFY_URL='http://gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg COOLIFY_FQDN='gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg COOLIFY_BRANCH='main' --build-arg COOLIFY_RESOURCE_UUID='gk44cooo4skc0sogwsoog0c8' --build-arg COOLIFY_CONTAINER_NAME='gk44cooo4skc0sogwsoog0c8-162823109145' --build-arg COOLIFY_BUILD_SECRETS_HASH=e1933e24ff8b1ec825332627644c295328998545576e2df9c2a2beb7fde29c04 --build-arg 'COOLIFY_URL=http://gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg 'COOLIFY_FQDN=gk44cooo4skc0sogwsoog0c8.49.13.157.193.sslip.io' --build-arg 'COOLIFY_BRANCH=main' --build-arg 'COOLIFY_RESOURCE_UUID=gk44cooo4skc0sogwsoog0c8' --build-arg 'COOLIFY_CONTAINER_NAME=gk44cooo4skc0sogwsoog0c8-162823109145' --progress plain -t gk44cooo4skc0sogwsoog0c8:394b6790855c78037b58adea9a27246f83d4c563 /artifacts/ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:28:32.738203
[CMD]: docker exec ukkwkosw80wwokgo04o0gcgs bash -c 'bash /artifacts/build.sh'
2025-Oct-27 16:28:32.738203
#0 building with "default" instance using docker driver
2025-Oct-27 16:28:32.738203
2025-Oct-27 16:28:32.738203
#1 [internal] load build definition from Dockerfile
2025-Oct-27 16:28:32.738203
#1 transferring dockerfile: 1.58kB done
2025-Oct-27 16:28:32.738203
#1 DONE 0.0s
2025-Oct-27 16:28:32.738203
2025-Oct-27 16:28:32.738203
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Oct-27 16:28:33.596060
#2 DONE 1.0s
2025-Oct-27 16:28:33.699689
#3 [internal] load .dockerignore
2025-Oct-27 16:28:33.699689
#3 transferring context: 2B done
2025-Oct-27 16:28:33.699689
#3 DONE 0.0s
2025-Oct-27 16:28:33.699689
2025-Oct-27 16:28:33.699689
#4 [1/9] FROM docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b
2025-Oct-27 16:28:33.699689
#4 DONE 0.0s
2025-Oct-27 16:28:33.699689
2025-Oct-27 16:28:33.699689
#5 [2/9] WORKDIR /app
2025-Oct-27 16:28:33.699689
#5 CACHED
2025-Oct-27 16:28:33.699689
2025-Oct-27 16:28:33.699689
#6 [internal] load build context
2025-Oct-27 16:28:33.699689
#6 transferring context: 2.21MB 0.1s done
2025-Oct-27 16:28:33.857781
#6 DONE 0.1s
2025-Oct-27 16:28:33.857781
2025-Oct-27 16:28:33.857781
#7 [3/9] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:28:39.124660
#7 5.500 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Oct-27 16:28:39.252001
#7 5.521 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Oct-27 16:28:39.252001
#7 5.521 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Oct-27 16:28:39.252001
#7 5.628 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Oct-27 16:28:39.468387
#7 5.722 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Oct-27 16:28:39.468387
#7 5.842 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [283 kB]
2025-Oct-27 16:28:40.784264
#7 7.156 Fetched 9336 kB in 7s (1329 kB/s)
2025-Oct-27 16:28:40.784264
#7 7.156 Reading package lists...
2025-Oct-27 16:28:41.533529
2025-Oct-27 16:28:41.721175
#7 7.946 Reading package lists...
2025-Oct-27 16:28:42.322908
2025-Oct-27 16:28:42.497978
#7 8.723 Building dependency tree...
2025-Oct-27 16:28:42.542378
#7 8.917 Reading state information...
2025-Oct-27 16:28:42.693504
2025-Oct-27 16:28:42.836010
#7 9.211 The following additional packages will be installed:
2025-Oct-27 16:28:42.836010
#7 9.211   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:28:42.990834
#7 9.212   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Oct-27 16:28:42.990834
#7 9.212   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Oct-27 16:28:42.990834
#7 9.212   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Oct-27 16:28:42.990834
#7 9.212   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Oct-27 16:28:42.990834
#7 9.212   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Oct-27 16:28:42.990834
#7 9.212   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Oct-27 16:28:42.990834
#7 9.212   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Oct-27 16:28:42.990834
#7 9.212   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Oct-27 16:28:42.990834
#7 9.212   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Oct-27 16:28:42.990834
#7 9.213   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Oct-27 16:28:42.990834
#7 9.213   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Oct-27 16:28:42.990834
#7 9.213   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Oct-27 16:28:42.990834
#7 9.213   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Oct-27 16:28:42.990834
#7 9.213   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Oct-27 16:28:42.990834
#7 9.213   rpcsvc-proto
2025-Oct-27 16:28:42.990834
#7 9.215 Suggested packages:
2025-Oct-27 16:28:42.990834
#7 9.215   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Oct-27 16:28:42.990834
#7 9.215   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Oct-27 16:28:42.990834
#7 9.215   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Oct-27 16:28:42.990834
#7 9.215   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Oct-27 16:28:42.990834
#7 9.215   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Oct-27 16:28:43.593312
#7 9.968 The following NEW packages will be installed:
2025-Oct-27 16:28:43.593312
#7 9.968   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:28:43.745524
#7 9.968   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Oct-27 16:28:43.745524
#7 9.968   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Oct-27 16:28:43.745524
#7 9.968   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Oct-27 16:28:43.745524
#7 9.968   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Oct-27 16:28:43.745524
#7 9.968   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Oct-27 16:28:43.745524
#7 9.969   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Oct-27 16:28:43.745524
#7 9.969   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Oct-27 16:28:43.745524
#7 9.969   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Oct-27 16:28:43.745524
#7 9.969   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Oct-27 16:28:43.745524
#7 9.969   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Oct-27 16:28:43.745524
#7 9.969   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Oct-27 16:28:43.745524
#7 9.969   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Oct-27 16:28:43.745524
#7 9.969   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Oct-27 16:28:43.745524
#7 9.970   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Oct-27 16:28:43.745524
#7 9.970   python3.11-minimal readline-common rpcsvc-proto
2025-Oct-27 16:28:49.813072
#7 16.19 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Oct-27 16:28:49.813072
#7 16.19 Need to get 91.3 MB of archives.
2025-Oct-27 16:28:49.813072
#7 16.19 After this operation, 354 MB of additional disk space will be used.
2025-Oct-27 16:28:49.813072
#7 16.19 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Oct-27 16:28:49.915451
#7 16.21 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Oct-27 16:28:49.923111
#7 16.23 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Oct-27 16:28:49.923111
#7 16.24 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Oct-27 16:28:49.923111
#7 16.26 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:28:49.923111
#7 16.26 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Oct-27 16:28:49.923111
#7 16.26 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Oct-27 16:28:49.923111
#7 16.26 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Oct-27 16:28:49.923111
#7 16.26 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Oct-27 16:28:49.923111
#7 16.26 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Oct-27 16:28:49.923111
#7 16.27 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Oct-27 16:28:49.923111
#7 16.27 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Oct-27 16:28:49.923111
#7 16.27 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Oct-27 16:28:49.923111
#7 16.27 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Oct-27 16:28:49.923111
#7 16.28 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Oct-27 16:28:49.923111
#7 16.28 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Oct-27 16:28:49.923111
#7 16.28 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Oct-27 16:28:49.923111
#7 16.28 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Oct-27 16:28:49.923111
#7 16.29 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Oct-27 16:28:50.015973
#7 16.30 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Oct-27 16:28:50.015973
#7 16.31 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Oct-27 16:28:50.015973
#7 16.31 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:28:50.015973
#7 16.31 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Oct-27 16:28:50.015973
#7 16.32 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Oct-27 16:28:50.015973
#7 16.32 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Oct-27 16:28:50.015973
#7 16.32 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Oct-27 16:28:50.015973
#7 16.33 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Oct-27 16:28:50.015973
#7 16.35 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Oct-27 16:28:50.015973
#7 16.36 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Oct-27 16:28:50.015973
#7 16.36 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Oct-27 16:28:50.015973
#7 16.36 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Oct-27 16:28:50.015973
#7 16.37 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Oct-27 16:28:50.015973
#7 16.37 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Oct-27 16:28:50.015973
#7 16.38 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Oct-27 16:28:50.015973
#7 16.38 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Oct-27 16:28:50.015973
#7 16.39 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Oct-27 16:28:50.130742
#7 16.40 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Oct-27 16:28:50.130742
#7 16.40 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Oct-27 16:28:50.130742
#7 16.47 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Oct-27 16:28:50.130742
#7 16.48 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Oct-27 16:28:50.130742
#7 16.48 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Oct-27 16:28:50.130742
#7 16.49 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Oct-27 16:28:50.130742
#7 16.49 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Oct-27 16:28:50.130742
#7 16.49 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Oct-27 16:28:50.138799
#7 16.49 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Oct-27 16:28:50.138799
#7 16.49 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Oct-27 16:28:50.138799
#7 16.50 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Oct-27 16:28:50.330917
#7 16.51 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Oct-27 16:28:50.330917
#7 16.53 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Oct-27 16:28:50.330917
#7 16.53 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Oct-27 16:28:50.330917
#7 16.53 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Oct-27 16:28:50.330917
#7 16.55 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Oct-27 16:28:50.341395
#7 16.71 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Oct-27 16:28:50.461187
#7 16.71 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Oct-27 16:28:50.461187
#7 16.71 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.153-1 [2192 kB]
2025-Oct-27 16:28:50.461187
#7 16.73 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Oct-27 16:28:50.461187
#7 16.73 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Oct-27 16:28:50.461187
#7 16.73 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Oct-27 16:28:50.461187
#7 16.73 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Oct-27 16:28:50.461187
#7 16.73 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Oct-27 16:28:50.461187
#7 16.74 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Oct-27 16:28:50.461187
#7 16.76 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Oct-27 16:28:50.461187
#7 16.84 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Oct-27 16:28:50.561163
#7 16.84 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Oct-27 16:28:50.561163
#7 16.84 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Oct-27 16:28:50.561163
#7 16.85 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Oct-27 16:28:50.561163
#7 16.86 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Oct-27 16:28:50.561163
#7 16.86 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Oct-27 16:28:50.561163
#7 16.87 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Oct-27 16:28:50.561163
#7 16.89 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Oct-27 16:28:50.561163
#7 16.89 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Oct-27 16:28:50.561163
#7 16.89 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Oct-27 16:28:50.561163
#7 16.89 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Oct-27 16:28:50.561163
#7 16.89 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Oct-27 16:28:50.561163
#7 16.89 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Oct-27 16:28:50.561163
#7 16.90 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Oct-27 16:28:50.561163
#7 16.90 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Oct-27 16:28:50.561163
#7 16.90 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Oct-27 16:28:50.561163
#7 16.91 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Oct-27 16:28:50.561163
#7 16.91 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Oct-27 16:28:50.561163
#7 16.91 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Oct-27 16:28:50.561163
#7 16.92 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Oct-27 16:28:50.561163
#7 16.92 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Oct-27 16:28:50.561163
#7 16.92 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Oct-27 16:28:50.561163
#7 16.92 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Oct-27 16:28:50.561163
#7 16.92 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Oct-27 16:28:50.561163
#7 16.93 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Oct-27 16:28:50.561163
#7 16.93 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Oct-27 16:28:50.561163
#7 16.93 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Oct-27 16:28:50.561163
#7 16.93 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Oct-27 16:28:50.561163
#7 16.93 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Oct-27 16:28:50.561163
#7 16.94 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Oct-27 16:28:50.561163
#7 16.94 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Oct-27 16:28:50.718200
#7 16.94 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Oct-27 16:28:50.718200
#7 16.94 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Oct-27 16:28:50.718200
#7 16.94 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Oct-27 16:28:50.718200
#7 16.94 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Oct-27 16:28:50.815131
#7 17.19 debconf: delaying package configuration, since apt-utils is not installed
2025-Oct-27 16:28:50.916323
#7 17.24 Fetched 91.3 MB in 7s (13.1 MB/s)
2025-Oct-27 16:28:50.916323
#7 17.28 Selecting previously unselected package libssl3:amd64.
2025-Oct-27 16:28:50.916323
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
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6095 files and directories currently installed.)
2025-Oct-27 16:28:50.916323
#7 17.29 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:28:50.916323
#7 17.29 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:28:51.178513
#7 17.55 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Oct-27 16:28:51.296865
#7 17.55 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:28:51.296865
#7 17.56 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:28:51.296865
#7 17.67 Selecting previously unselected package libexpat1:amd64.
2025-Oct-27 16:28:51.510969
#7 17.67 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:28:51.510969
#7 17.68 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:28:51.510969
#7 17.73 Selecting previously unselected package python3.11-minimal.
2025-Oct-27 16:28:51.510969
#7 17.73 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:28:51.510969
#7 17.74 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:28:51.614058
#7 17.99 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:28:51.786403
#7 18.00 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:28:51.786403
#7 18.01 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:28:51.786403
#7 18.01 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:28:52.590405
#7 18.96 Selecting previously unselected package python3-minimal.
2025-Oct-27 16:28:52.590405
#7 18.96 (Reading database ...
2025-Oct-27 16:28:52.691848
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
2025-Oct-27 16:28:52.691848
#7 18.97 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:28:52.691848
#7 18.98 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:28:52.691848
#7 19.02 Selecting previously unselected package media-types.
2025-Oct-27 16:28:52.691848
#7 19.02 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Oct-27 16:28:52.691848
#7 19.02 Unpacking media-types (10.0.0) ...
2025-Oct-27 16:28:52.691848
#7 19.06 Selecting previously unselected package libncursesw6:amd64.
2025-Oct-27 16:28:52.691848
#7 19.06 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Oct-27 16:28:52.691848
#7 19.07 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:28:52.822587
#7 19.11 Selecting previously unselected package libkrb5support0:amd64.
2025-Oct-27 16:28:52.822587
#7 19.11 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:28:52.822587
#7 19.12 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:28:52.822587
#7 19.15 Selecting previously unselected package libk5crypto3:amd64.
2025-Oct-27 16:28:52.822587
#7 19.15 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:28:52.822587
#7 19.16 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:28:52.822587
#7 19.20 Selecting previously unselected package libkeyutils1:amd64.
2025-Oct-27 16:28:52.940267
#7 19.20 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Oct-27 16:28:52.940267
#7 19.20 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:28:52.940267
#7 19.24 Selecting previously unselected package libkrb5-3:amd64.
2025-Oct-27 16:28:52.940267
#7 19.24 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:28:52.940267
#7 19.24 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:28:52.940267
#7 19.32 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Oct-27 16:28:53.073696
#7 19.32 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:28:53.073696
#7 19.32 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:28:53.073696
#7 19.37 Selecting previously unselected package libtirpc-common.
2025-Oct-27 16:28:53.073696
#7 19.37 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Oct-27 16:28:53.073696
#7 19.37 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:28:53.073696
#7 19.40 Selecting previously unselected package libtirpc3:amd64.
2025-Oct-27 16:28:53.073696
#7 19.40 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:28:53.073696
#7 19.41 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:28:53.073696
#7 19.45 Selecting previously unselected package libnsl2:amd64.
2025-Oct-27 16:28:53.174458
#7 19.45 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Oct-27 16:28:53.174458
#7 19.45 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:28:53.174458
#7 19.49 Selecting previously unselected package readline-common.
2025-Oct-27 16:28:53.174458
#7 19.50 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Oct-27 16:28:53.174458
#7 19.50 Unpacking readline-common (8.2-1.3) ...
2025-Oct-27 16:28:53.174458
#7 19.55 Selecting previously unselected package libreadline8:amd64.
2025-Oct-27 16:28:53.174458
#7 19.55 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Oct-27 16:28:53.338260
#7 19.55 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:28:53.338260
#7 19.61 Selecting previously unselected package libsqlite3-0:amd64.
2025-Oct-27 16:28:53.338260
#7 19.61 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Oct-27 16:28:53.338260
#7 19.62 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:28:53.338260
#7 19.71 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Oct-27 16:28:53.492989
#7 19.71 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:28:53.492989
#7 19.72 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:28:53.569052
#7 19.94 Selecting previously unselected package python3.11.
2025-Oct-27 16:28:53.678168
#7 19.95 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:28:53.678168
#7 19.95 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:28:53.678168
#7 20.01 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Oct-27 16:28:53.678168
#7 20.01 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:28:53.678168
#7 20.01 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:28:53.678168
#7 20.05 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:28:53.909484
#7 20.28 Selecting previously unselected package python3.
2025-Oct-27 16:28:53.909484
#7 20.28 (Reading database ... 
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
2025-Oct-27 16:28:54.106662
(Reading database ... 75%
(Reading database ... 80%
(Reading database ... 85%
(Reading database ... 90%
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6931 files and directories currently installed.)
2025-Oct-27 16:28:54.106662
#7 20.29 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:28:54.106662
#7 20.30 Unpacking python3 (3.11.2-1+b1) ...
2025-Oct-27 16:28:54.106662
#7 20.33 Selecting previously unselected package openssl.
2025-Oct-27 16:28:54.106662
#7 20.33 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:28:54.106662
#7 20.33 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:28:54.127079
#7 20.50 Selecting previously unselected package ca-certificates.
2025-Oct-27 16:28:54.254889
#7 20.50 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Oct-27 16:28:54.254889
#7 20.51 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:28:54.254889
#7 20.59 Selecting previously unselected package krb5-locales.
2025-Oct-27 16:28:54.254889
#7 20.59 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Oct-27 16:28:54.254889
#7 20.60 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:28:54.254889
#7 20.63 Selecting previously unselected package manpages.
2025-Oct-27 16:28:54.385396
#7 20.63 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Oct-27 16:28:54.385396
#7 20.64 Unpacking manpages (6.03-2) ...
2025-Oct-27 16:28:54.385396
#7 20.76 Selecting previously unselected package binutils-common:amd64.
2025-Oct-27 16:28:54.542405
#7 20.76 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Oct-27 16:28:54.542405
#7 20.77 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:28:54.699924
#7 21.08 Selecting previously unselected package libbinutils:amd64.
2025-Oct-27 16:28:54.803992
#7 21.08 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Oct-27 16:28:54.803992
#7 21.08 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:28:54.803992
#7 21.18 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Oct-27 16:28:54.904386
#7 21.18 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Oct-27 16:28:54.904386
#7 21.18 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:28:54.904386
#7 21.23 Selecting previously unselected package libctf0:amd64.
2025-Oct-27 16:28:54.904386
#7 21.23 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Oct-27 16:28:54.904386
#7 21.23 Unpacking libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:28:54.904386
#7 21.28 Selecting previously unselected package libgprofng0:amd64.
2025-Oct-27 16:28:54.904386
#7 21.28 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Oct-27 16:28:55.027768
#7 21.29 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:28:55.027768
#7 21.40 Selecting previously unselected package libjansson4:amd64.
2025-Oct-27 16:28:55.220372
#7 21.40 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Oct-27 16:28:55.220372
#7 21.41 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:28:55.220372
#7 21.44 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Oct-27 16:28:55.220372
#7 21.44 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Oct-27 16:28:55.220372
#7 21.44 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:28:55.345131
#7 21.72 Selecting previously unselected package binutils.
2025-Oct-27 16:28:55.492438
#7 21.72 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Oct-27 16:28:55.492438
#7 21.73 Unpacking binutils (2.40-2) ...
2025-Oct-27 16:28:55.492438
#7 21.76 Selecting previously unselected package libisl23:amd64.
2025-Oct-27 16:28:55.492438
#7 21.77 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Oct-27 16:28:55.492438
#7 21.77 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:28:55.492438
#7 21.87 Selecting previously unselected package libmpfr6:amd64.
2025-Oct-27 16:28:55.604042
#7 21.87 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Oct-27 16:28:55.610617
#7 21.87 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:28:55.610617
#7 21.94 Selecting previously unselected package libmpc3:amd64.
2025-Oct-27 16:28:55.610617
#7 21.95 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Oct-27 16:28:55.610617
#7 21.95 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:28:55.610617
#7 21.98 Selecting previously unselected package cpp-12.
2025-Oct-27 16:28:55.763282
#7 21.98 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:55.763282
#7 21.99 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:56.470640
#7 22.85 Selecting previously unselected package cpp.
2025-Oct-27 16:28:56.479869
2025-Oct-27 16:28:56.657215
#7 22.85 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:28:56.657215
#7 22.85 Unpacking cpp (4:12.2.0-3) ...
2025-Oct-27 16:28:56.657215
#7 22.88 Selecting previously unselected package fonts-dejavu-core.
2025-Oct-27 16:28:56.657215
#7 22.88 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Oct-27 16:28:56.657215
#7 22.88 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:28:56.663843
#7 23.04 Selecting previously unselected package fontconfig-config.
2025-Oct-27 16:28:56.815018
#7 23.04 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Oct-27 16:28:56.845681
#7 23.22 Unpacking fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:28:56.946919
#7 23.28 Selecting previously unselected package libcc1-0:amd64.
2025-Oct-27 16:28:56.946919
#7 23.28 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:56.946919
#7 23.28 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:56.946919
#7 23.32 Selecting previously unselected package libgomp1:amd64.
2025-Oct-27 16:28:57.072059
#7 23.32 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.072059
#7 23.33 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.072059
#7 23.37 Selecting previously unselected package libitm1:amd64.
2025-Oct-27 16:28:57.072059
#7 23.38 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.072059
#7 23.38 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.072059
#7 23.41 Selecting previously unselected package libatomic1:amd64.
2025-Oct-27 16:28:57.072059
#7 23.42 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.072059
#7 23.42 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.072059
#7 23.45 Selecting previously unselected package libasan8:amd64.
2025-Oct-27 16:28:57.226976
#7 23.45 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.226976
#7 23.45 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.341765
#7 23.72 Selecting previously unselected package liblsan0:amd64.
2025-Oct-27 16:28:57.476422
#7 23.72 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.476422
#7 23.72 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.476422
#7 23.85 Selecting previously unselected package libtsan2:amd64.
2025-Oct-27 16:28:57.632733
#7 23.85 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.632733
#7 23.86 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.835984
#7 24.21 Selecting previously unselected package libubsan1:amd64.
2025-Oct-27 16:28:57.958318
#7 24.21 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:57.958318
#7 24.22 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:57.958318
#7 24.33 Selecting previously unselected package libquadmath0:amd64.
2025-Oct-27 16:28:58.164427
#7 24.34 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:58.164427
#7 24.34 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:58.164427
#7 24.38 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Oct-27 16:28:58.164427
#7 24.39 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:58.164427
#7 24.39 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:58.267805
#7 24.64 Selecting previously unselected package gcc-12.
2025-Oct-27 16:28:58.427363
#7 24.65 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:28:58.427363
#7 24.65 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:28:59.336842
#7 25.71 Selecting previously unselected package gcc.
2025-Oct-27 16:28:59.577613
#7 25.71 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:28:59.577613
#7 25.72 Unpacking gcc (4:12.2.0-3) ...
2025-Oct-27 16:28:59.577613
#7 25.75 Selecting previously unselected package libc-dev-bin.
2025-Oct-27 16:28:59.577613
#7 25.75 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:28:59.577613
#7 25.75 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:28:59.577613
#7 25.80 Selecting previously unselected package linux-libc-dev:amd64.
2025-Oct-27 16:28:59.577613
#7 25.80 Preparing to unpack .../33-linux-libc-dev_6.1.153-1_amd64.deb ...
2025-Oct-27 16:28:59.577613
#7 25.80 Unpacking linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:28:59.636341
#7 26.01 Selecting previously unselected package libcrypt-dev:amd64.
2025-Oct-27 16:28:59.738917
#7 26.01 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Oct-27 16:28:59.738917
#7 26.02 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:28:59.738917
#7 26.06 Selecting previously unselected package libtirpc-dev:amd64.
2025-Oct-27 16:28:59.738917
#7 26.06 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:28:59.738917
#7 26.07 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:28:59.738917
#7 26.11 Selecting previously unselected package libnsl-dev:amd64.
2025-Oct-27 16:28:59.738917
#7 26.11 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Oct-27 16:28:59.738917
#7 26.11 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:28:59.978136
#7 26.15 Selecting previously unselected package rpcsvc-proto.
2025-Oct-27 16:28:59.978136
#7 26.15 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Oct-27 16:28:59.978136
#7 26.15 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:28:59.978136
#7 26.20 Selecting previously unselected package libc6-dev:amd64.
2025-Oct-27 16:28:59.978136
#7 26.20 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:28:59.978136
#7 26.20 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:29:00.089962
#7 26.47 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Oct-27 16:29:00.245820
#7 26.47 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:00.245820
#7 26.47 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:00.393947
#7 26.77 Selecting previously unselected package g++-12.
2025-Oct-27 16:29:00.393947
#7 26.77 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:00.549197
#7 26.77 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:01.344860
#7 27.72 Selecting previously unselected package g++.
2025-Oct-27 16:29:01.466134
#7 27.72 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:29:01.466134
#7 27.73 Unpacking g++ (4:12.2.0-3) ...
2025-Oct-27 16:29:01.466134
#7 27.75 Selecting previously unselected package libabsl20220623:amd64.
2025-Oct-27 16:29:01.466134
#7 27.76 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:01.466134
#7 27.76 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:29:01.466134
#7 27.84 Selecting previously unselected package libaom3:amd64.
2025-Oct-27 16:29:01.623867
#7 27.84 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:01.623867
#7 27.85 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:29:01.727040
#7 28.10 Selecting previously unselected package libdav1d6:amd64.
2025-Oct-27 16:29:01.883674
#7 28.11 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Oct-27 16:29:01.883674
#7 28.11 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:29:01.883674
#7 28.19 Selecting previously unselected package libgav1-1:amd64.
2025-Oct-27 16:29:01.883674
#7 28.19 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Oct-27 16:29:01.883674
#7 28.20 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:29:01.883674
#7 28.26 Selecting previously unselected package librav1e0:amd64.
2025-Oct-27 16:29:02.006508
#7 28.26 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Oct-27 16:29:02.006508
#7 28.27 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:29:02.006508
#7 28.38 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Oct-27 16:29:02.161628
#7 28.39 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Oct-27 16:29:02.161628
#7 28.39 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:29:02.329453
#7 28.70 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Oct-27 16:29:02.460130
#7 28.71 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Oct-27 16:29:02.460130
#7 28.71 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:29:02.460130
#7 28.77 Selecting previously unselected package libyuv0:amd64.
2025-Oct-27 16:29:02.460130
#7 28.77 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Oct-27 16:29:02.460130
#7 28.78 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:29:02.460130
#7 28.83 Selecting previously unselected package libavif15:amd64.
2025-Oct-27 16:29:02.585294
#7 28.84 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:29:02.585294
#7 28.85 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:29:02.585294
#7 28.89 Selecting previously unselected package libbrotli1:amd64.
2025-Oct-27 16:29:02.585294
#7 28.89 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Oct-27 16:29:02.585294
#7 28.89 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:29:02.585294
#7 28.96 Selecting previously unselected package libbsd0:amd64.
2025-Oct-27 16:29:02.701850
#7 28.96 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Oct-27 16:29:02.701850
#7 28.97 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:29:02.701850
#7 29.01 Selecting previously unselected package libpng16-16:amd64.
2025-Oct-27 16:29:02.701850
#7 29.02 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Oct-27 16:29:02.701850
#7 29.02 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:29:02.701850
#7 29.08 Selecting previously unselected package libfreetype6:amd64.
2025-Oct-27 16:29:02.843262
#7 29.08 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Oct-27 16:29:02.843262
#7 29.08 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:29:02.843262
#7 29.17 Selecting previously unselected package libfontconfig1:amd64.
2025-Oct-27 16:29:02.843262
#7 29.17 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Oct-27 16:29:02.843262
#7 29.17 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:29:02.843262
#7 29.22 Selecting previously unselected package libde265-0:amd64.
2025-Oct-27 16:29:02.954030
#7 29.22 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:02.954030
#7 29.23 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:29:02.954030
#7 29.29 Selecting previously unselected package libnuma1:amd64.
2025-Oct-27 16:29:02.954030
#7 29.29 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Oct-27 16:29:02.954030
#7 29.29 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:29:02.954030
#7 29.33 Selecting previously unselected package libx265-199:amd64.
2025-Oct-27 16:29:03.111338
#7 29.33 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Oct-27 16:29:03.111338
#7 29.34 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:29:03.157660
#7 29.53 Selecting previously unselected package libheif1:amd64.
2025-Oct-27 16:29:03.273804
#7 29.54 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:29:03.273804
#7 29.54 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:29:03.273804
#7 29.60 Selecting previously unselected package libdeflate0:amd64.
2025-Oct-27 16:29:03.273804
#7 29.60 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Oct-27 16:29:03.273804
#7 29.61 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:29:03.273804
#7 29.65 Selecting previously unselected package libjbig0:amd64.
2025-Oct-27 16:29:03.374929
#7 29.65 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Oct-27 16:29:03.374929
#7 29.66 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:29:03.374929
#7 29.69 Selecting previously unselected package liblerc4:amd64.
2025-Oct-27 16:29:03.374929
#7 29.69 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Oct-27 16:29:03.374929
#7 29.69 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:29:03.374929
#7 29.75 Selecting previously unselected package libwebp7:amd64.
2025-Oct-27 16:29:03.374929
#7 29.75 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Oct-27 16:29:03.374929
#7 29.75 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:29:03.498865
#7 29.82 Selecting previously unselected package libtiff6:amd64.
2025-Oct-27 16:29:03.498865
#7 29.82 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Oct-27 16:29:03.498865
#7 29.82 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:29:03.498865
#7 29.87 Selecting previously unselected package libxau6:amd64.
2025-Oct-27 16:29:03.599891
#7 29.88 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Oct-27 16:29:03.599891
#7 29.88 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:29:03.599891
#7 29.92 Selecting previously unselected package libxdmcp6:amd64.
2025-Oct-27 16:29:03.599891
#7 29.92 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Oct-27 16:29:03.599891
#7 29.92 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:29:03.599891
#7 29.97 Selecting previously unselected package libxcb1:amd64.
2025-Oct-27 16:29:03.599891
#7 29.97 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Oct-27 16:29:03.599891
#7 29.97 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:29:03.731430
#7 30.01 Selecting previously unselected package libx11-data.
2025-Oct-27 16:29:03.731430
#7 30.02 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Oct-27 16:29:03.731430
#7 30.02 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:03.731430
#7 30.11 Selecting previously unselected package libx11-6:amd64.
2025-Oct-27 16:29:03.831743
#7 30.11 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Oct-27 16:29:03.831743
#7 30.11 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:03.831743
#7 30.21 Selecting previously unselected package libxpm4:amd64.
2025-Oct-27 16:29:03.831743
#7 30.21 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Oct-27 16:29:03.962582
#7 30.21 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:29:03.962582
#7 30.25 Selecting previously unselected package libgd3:amd64.
2025-Oct-27 16:29:03.962582
#7 30.25 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Oct-27 16:29:03.962582
#7 30.25 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:29:03.962582
#7 30.30 Selecting previously unselected package libc-devtools.
2025-Oct-27 16:29:03.962582
#7 30.30 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:29:03.962582
#7 30.30 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:29:03.962582
#7 30.34 Selecting previously unselected package libgpm2:amd64.
2025-Oct-27 16:29:04.067711
#7 30.34 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Oct-27 16:29:04.067711
#7 30.35 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:29:04.067711
#7 30.37 Selecting previously unselected package make.
2025-Oct-27 16:29:04.067711
#7 30.37 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Oct-27 16:29:04.067711
#7 30.38 Unpacking make (4.3-4.1) ...
2025-Oct-27 16:29:04.067711
#7 30.44 Selecting previously unselected package manpages-dev.
2025-Oct-27 16:29:04.224489
#7 30.45 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Oct-27 16:29:04.224489
#7 30.45 Unpacking manpages-dev (6.03-2) ...
2025-Oct-27 16:29:04.402915
#7 30.78 Setting up media-types (10.0.0) ...
2025-Oct-27 16:29:04.505504
#7 30.79 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:29:04.505504
#7 30.79 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:29:04.505504
#7 30.80 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:29:04.505504
#7 30.81 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:29:04.505504
#7 30.81 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:29:04.505504
#7 30.82 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:29:04.505504
#7 30.82 Setting up manpages (6.03-2) ...
2025-Oct-27 16:29:04.505504
#7 30.83 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:29:04.505504
#7 30.84 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:29:04.505504
#7 30.84 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:29:04.505504
#7 30.85 Setting up binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:29:04.505504
#7 30.86 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:29:04.505504
#7 30.87 Setting up linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:29:04.505504
#7 30.87 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:29:04.505504
#7 30.88 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:04.608188
#7 30.89 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:29:04.608188
#7 30.90 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.608188
#7 30.90 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:29:04.608188
#7 30.91 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:29:04.608188
#7 30.91 Setting up libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:29:04.608188
#7 30.92 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:04.608188
#7 30.93 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:29:04.608188
#7 30.94 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:29:04.608188
#7 30.94 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:04.608188
#7 30.95 Setting up make (4.3-4.1) ...
2025-Oct-27 16:29:04.608188
#7 30.95 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:29:04.608188
#7 30.96 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.608188
#7 30.97 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:29:04.608188
#7 30.97 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:29:04.608188
#7 30.98 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.608188
#7 30.98 Setting up fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:29:04.710047
#7 31.02 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:29:04.710047
#7 31.03 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:29:04.710047
#7 31.04 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:04.710047
#7 31.04 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:29:04.710047
#7 31.05 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:29:04.710047
#7 31.06 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.710047
#7 31.07 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:29:04.710047
#7 31.07 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:29:04.710047
#7 31.09 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:29:04.813506
#7 31.09 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.813506
#7 31.10 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:04.813506
#7 31.10 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.813506
#7 31.11 Setting up libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:29:04.813506
#7 31.12 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:29:04.813506
#7 31.12 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:29:04.813506
#7 31.13 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:29:04.813506
#7 31.14 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:29:04.813506
#7 31.15 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:29:04.813506
#7 31.16 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:29:04.813506
#7 31.16 Setting up readline-common (8.2-1.3) ...
2025-Oct-27 16:29:04.813506
#7 31.17 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.813506
#7 31.18 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.813506
#7 31.18 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.813506
#7 31.19 Setting up libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:29:04.980071
#7 31.19 Setting up manpages-dev (6.03-2) ...
2025-Oct-27 16:29:04.980071
#7 31.20 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:29:04.980071
#7 31.20 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:04.980071
#7 31.21 Setting up libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:29:04.980071
#7 31.21 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:29:04.980071
#7 31.22 Setting up fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:29:04.980071
#7 31.36 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:29:04.980071
#7 31.36 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:29:04.980071
#7 31.36 debconf: falling back to frontend: Readline
2025-Oct-27 16:29:05.131360
#7 31.36 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:29:05.131360
#7 31.36 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:29:05.131360
#7 31.36 debconf: falling back to frontend: Teletype
2025-Oct-27 16:29:05.246564
#7 31.62 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:29:05.385306
#7 31.63 Setting up ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:29:05.385306
#7 31.76 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:29:05.385306
#7 31.76 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:29:05.385306
#7 31.76 debconf: falling back to frontend: Readline
2025-Oct-27 16:29:05.535588
#7 31.76 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:29:05.535588
#7 31.76 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:29:05.535588
#7 31.76 debconf: falling back to frontend: Teletype
2025-Oct-27 16:29:06.116844
#7 32.49 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:29:07.198349
#7 33.57 142 added, 0 removed; done.
2025-Oct-27 16:29:07.303136
#7 33.62 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:29:07.303136
#7 33.63 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:29:07.303136
#7 33.63 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:07.303136
#7 33.64 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:07.303136
#7 33.65 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:29:07.303136
#7 33.66 Setting up cpp (4:12.2.0-3) ...
2025-Oct-27 16:29:07.303136
#7 33.68 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:07.409770
#7 33.69 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:29:07.409770
#7 33.70 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:29:07.409770
#7 33.70 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:29:07.409770
#7 33.71 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:29:07.409770
#7 33.71 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:29:07.409770
#7 33.72 Setting up binutils (2.40-2) ...
2025-Oct-27 16:29:07.409770
#7 33.72 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:29:07.409770
#7 33.75 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:07.409770
#7 33.76 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:29:07.409770
#7 33.77 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:29:07.409770
#7 33.78 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:29:07.409770
#7 33.78 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:07.627608
#7 33.79 Setting up gcc (4:12.2.0-3) ...
2025-Oct-27 16:29:07.627608
#7 33.82 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:29:07.627608
#7 33.83 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:29:07.627608
#7 33.84 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:29:07.627608
#7 33.85 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:08.451700
#7 34.83 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:08.607815
#7 34.84 Setting up python3 (3.11.2-1+b1) ...
2025-Oct-27 16:29:08.607815
#7 34.85 running python rtupdate hooks for python3.11...
2025-Oct-27 16:29:08.607815
#7 34.85 running python post-rtupdate hooks for python3.11...
2025-Oct-27 16:29:08.607815
#7 34.98 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:08.824446
#7 34.99 Setting up g++ (4:12.2.0-3) ...
2025-Oct-27 16:29:08.824446
#7 35.00 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Oct-27 16:29:08.824446
#7 35.00 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:29:08.824446
#7 35.04 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:29:08.824446
#7 35.05 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:29:09.469245
#7 35.85 0 added, 0 removed; done.
2025-Oct-27 16:29:09.469245
#7 35.85 Running hooks in /etc/ca-certificates/update.d...
2025-Oct-27 16:29:09.622423
#7 35.85 done.
2025-Oct-27 16:29:09.724698
#7 DONE 36.1s
2025-Oct-27 16:29:09.975709
#8 [4/9] COPY package*.json ./
2025-Oct-27 16:29:09.975709
#8 DONE 0.0s
2025-Oct-27 16:29:09.975709
2025-Oct-27 16:29:09.975709
#9 [5/9] COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:29:09.975709
#9 DONE 0.0s
2025-Oct-27 16:29:09.975709
2025-Oct-27 16:29:09.975709
#10 [6/9] COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:29:09.975709
#10 DONE 0.0s
2025-Oct-27 16:29:09.975709
2025-Oct-27 16:29:09.975709
#11 [7/9] RUN npm ci
2025-Oct-27 16:29:31.376824
#11 21.55
2025-Oct-27 16:29:31.376824
#11 21.55 added 282 packages, and audited 285 packages in 21s
2025-Oct-27 16:29:31.376824
#11 21.55
2025-Oct-27 16:29:31.376824
#11 21.55 34 packages are looking for funding
2025-Oct-27 16:29:31.376824
#11 21.55   run `npm fund` for details
2025-Oct-27 16:29:31.533340
#11 21.56
2025-Oct-27 16:29:31.533340
#11 21.56 2 moderate severity vulnerabilities
2025-Oct-27 16:29:31.533340
#11 21.56
2025-Oct-27 16:29:31.533340
#11 21.56 To address all issues, run:
2025-Oct-27 16:29:31.533340
#11 21.56   npm audit fix
2025-Oct-27 16:29:31.533340
#11 21.56
2025-Oct-27 16:29:31.533340
#11 21.56 Run `npm audit` for details.
2025-Oct-27 16:29:31.533340
#11 21.56 npm notice
2025-Oct-27 16:29:31.533340
#11 21.56 npm notice New major version of npm available! 10.9.4 -> 11.6.2
2025-Oct-27 16:29:31.533340
#11 21.56 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.2
2025-Oct-27 16:29:31.533340
#11 21.56 npm notice To update run: npm install -g npm@11.6.2
2025-Oct-27 16:29:31.533340
#11 21.56 npm notice
2025-Oct-27 16:29:31.791905
#11 DONE 22.0s
2025-Oct-27 16:29:32.008756
#12 [8/9] COPY . .
2025-Oct-27 16:29:32.008756
#12 DONE 0.1s
2025-Oct-27 16:29:32.008756
2025-Oct-27 16:29:32.008756
#13 [9/9] RUN npm run build
2025-Oct-27 16:29:32.111087
#13 0.252
2025-Oct-27 16:29:32.121951
#13 0.252 > renting-management-app@1.0.0 build
2025-Oct-27 16:29:32.121951
#13 0.252 > npm run build:frontend && npm run build:backend
2025-Oct-27 16:29:32.121951
#13 0.252
2025-Oct-27 16:29:32.266649
#13 0.408
2025-Oct-27 16:29:32.266649
#13 0.408 > renting-management-app@1.0.0 build:frontend
2025-Oct-27 16:29:32.266649
#13 0.408 > cd apps/frontend && npm run build
2025-Oct-27 16:29:32.266649
#13 0.408
2025-Oct-27 16:29:32.492850
#13 0.635
2025-Oct-27 16:29:32.492850
#13 0.635 > frontend@0.1.0 build
2025-Oct-27 16:29:32.492850
#13 0.635 > next build --turbopack
2025-Oct-27 16:29:32.492850
#13 0.635
2025-Oct-27 16:29:33.632644
#13 1.774 Attention: Next.js now collects completely anonymous telemetry regarding usage.
2025-Oct-27 16:29:33.746581
#13 1.775 This information is used to shape Next.js' roadmap and prioritize features.
2025-Oct-27 16:29:33.746581
#13 1.775 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
2025-Oct-27 16:29:33.746581
#13 1.775 https://nextjs.org/telemetry
2025-Oct-27 16:29:33.746581
#13 1.775
2025-Oct-27 16:29:33.746581
#13 1.888    ▲ Next.js 15.5.4 (Turbopack)
2025-Oct-27 16:29:33.854700
#13 1.888
2025-Oct-27 16:29:33.854700
#13 1.996    Creating an optimized production build ...
2025-Oct-27 16:29:37.629813
#13 5.772 (node:98) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///app/apps/frontend/postcss.config.js is not specified and it doesn't parse as CommonJS.
2025-Oct-27 16:29:37.629813
#13 5.772 Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
2025-Oct-27 16:29:37.629813
#13 5.772 To eliminate this warning, add "type": "module" to /app/apps/frontend/package.json.
2025-Oct-27 16:29:37.629813
#13 5.772 (Use `node --trace-warnings ...` to show where the warning was created)
2025-Oct-27 16:29:51.692385
#13 19.83  ✓ Finished writing to disk in 28ms
2025-Oct-27 16:29:51.862438
#13 19.85
2025-Oct-27 16:29:51.862438
#13 19.85 > Build error occurred
2025-Oct-27 16:29:51.862438
#13 19.85 [Error: Turbopack build failed with 1 errors:
2025-Oct-27 16:29:51.862438
#13 19.85 ./apps/frontend/src/app/globals.css
2025-Oct-27 16:29:51.862438
#13 19.85 Error evaluating Node.js code
2025-Oct-27 16:29:51.862438
#13 19.85 Error: Cannot find module '@tailwindcss/postcss'
2025-Oct-27 16:29:51.862438
#13 19.85 Require stack:
2025-Oct-27 16:29:51.862438
#13 19.85 - /app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js
2025-Oct-27 16:29:51.862438
#13 19.85 - /app/apps/frontend/.next/build/chunks/[turbopack]_runtime.js
2025-Oct-27 16:29:51.862438
#13 19.85 - /app/apps/frontend/.next/postcss.js
2025-Oct-27 16:29:51.862438
#13 19.85     [at Function._resolveFilename (node:internal/modules/cjs/loader:1383:15)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at defaultResolveImpl (node:internal/modules/cjs/loader:1025:19)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1030:22)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at Function._load (node:internal/modules/cjs/loader:1192:37)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at TracingChannel.traceSync (node:diagnostics_channel:328:14)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at wrapModuleLoad (node:internal/modules/cjs/loader:237:24)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at Module.require (node:internal/modules/cjs/loader:1463:12)]
2025-Oct-27 16:29:51.862438
#13 19.85     [at require (node:internal/modules/helpers:147:16)]
2025-Oct-27 16:29:51.862438
#13 19.85     at turbopack:///[turbopack-node]/transforms/postcss.ts:49:25 [/app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js:160:33]
2025-Oct-27 16:29:51.862438
#13 19.85     [at <anonymous>]
2025-Oct-27 16:29:51.862438
#13 19.85
2025-Oct-27 16:29:51.862438
#13 19.85 ]
2025-Oct-27 16:29:57.803094
#13 25.94 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:29:57.917166
#13 25.94 npm error code 1
2025-Oct-27 16:29:57.917166
#13 25.94 npm error path /app/apps/frontend
2025-Oct-27 16:29:57.917166
#13 25.94 npm error workspace frontend@0.1.0
2025-Oct-27 16:29:57.917166
#13 25.94 npm error location /app/apps/frontend
2025-Oct-27 16:29:57.917166
#13 25.94 npm error command failed
2025-Oct-27 16:29:57.917166
#13 25.94 npm error command sh -c next build --turbopack
2025-Oct-27 16:29:57.917166
#13 ERROR: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:29:57.917166
------
2025-Oct-27 16:29:57.917166
> [9/9] RUN npm run build:
2025-Oct-27 16:29:57.917166
19.85     [at <anonymous>]
2025-Oct-27 16:29:57.917166
19.85
2025-Oct-27 16:29:57.917166
19.85 ]
2025-Oct-27 16:29:57.917166
25.94 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:29:57.917166
25.94 npm error code 1
2025-Oct-27 16:29:57.917166
25.94 npm error path /app/apps/frontend
2025-Oct-27 16:29:57.917166
25.94 npm error workspace frontend@0.1.0
2025-Oct-27 16:29:57.917166
25.94 npm error location /app/apps/frontend
2025-Oct-27 16:29:57.917166
25.94 npm error command failed
2025-Oct-27 16:29:57.917166
25.94 npm error command sh -c next build --turbopack
2025-Oct-27 16:29:57.917166
------
2025-Oct-27 16:29:57.925340
Dockerfile:49
2025-Oct-27 16:29:57.925340
--------------------
2025-Oct-27 16:29:57.925340
47 |     ARG NODE_ENV=production
2025-Oct-27 16:29:57.925340
48 |     ENV NODE_ENV=$NODE_ENV
2025-Oct-27 16:29:57.925340
49 | >>> RUN npm run build
2025-Oct-27 16:29:57.925340
50 |
2025-Oct-27 16:29:57.925340
51 |     # Expose port (adjust based on your needs)
2025-Oct-27 16:29:57.925340
--------------------
2025-Oct-27 16:29:57.925340
ERROR: failed to build: failed to solve: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:29:57.931691
exit status 1
2025-Oct-27 16:29:57.969188
Oops something is not okay, are you okay? 😢
2025-Oct-27 16:29:57.987637
#0 building with "default" instance using docker driver
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#1 [internal] load build definition from Dockerfile
2025-Oct-27 16:29:57.987637
#1 transferring dockerfile: 1.58kB done
2025-Oct-27 16:29:57.987637
#1 DONE 0.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Oct-27 16:29:57.987637
#2 DONE 1.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#3 [internal] load .dockerignore
2025-Oct-27 16:29:57.987637
#3 transferring context: 2B done
2025-Oct-27 16:29:57.987637
#3 DONE 0.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#4 [1/9] FROM docker.io/library/node:22-slim@sha256:f9f7f95dcf1f007b007c4dcd44ea8f7773f931b71dc79d57c216e731c87a090b
2025-Oct-27 16:29:57.987637
#4 DONE 0.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#5 [2/9] WORKDIR /app
2025-Oct-27 16:29:57.987637
#5 CACHED
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#6 [internal] load build context
2025-Oct-27 16:29:57.987637
#6 transferring context: 2.21MB 0.1s done
2025-Oct-27 16:29:57.987637
#6 DONE 0.1s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#7 [3/9] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Oct-27 16:29:57.987637
#7 5.500 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Oct-27 16:29:57.987637
#7 5.521 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Oct-27 16:29:57.987637
#7 5.521 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Oct-27 16:29:57.987637
#7 5.628 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Oct-27 16:29:57.987637
#7 5.722 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Oct-27 16:29:57.987637
#7 5.842 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [283 kB]
2025-Oct-27 16:29:57.987637
#7 7.156 Fetched 9336 kB in 7s (1329 kB/s)
2025-Oct-27 16:29:57.987637
#7 7.156 Reading package lists...
2025-Oct-27 16:29:57.987637
#7 7.946 Reading package lists...
2025-Oct-27 16:29:57.987637
#7 8.723 Building dependency tree...
2025-Oct-27 16:29:57.987637
#7 8.917 Reading state information...
2025-Oct-27 16:29:57.987637
#7 9.211 The following additional packages will be installed:
2025-Oct-27 16:29:57.987637
#7 9.211   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:29:57.987637
#7 9.212   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Oct-27 16:29:57.987637
#7 9.212   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Oct-27 16:29:57.987637
#7 9.212   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Oct-27 16:29:57.987637
#7 9.212   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Oct-27 16:29:57.987637
#7 9.212   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Oct-27 16:29:57.987637
#7 9.212   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Oct-27 16:29:57.987637
#7 9.212   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Oct-27 16:29:57.987637
#7 9.212   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Oct-27 16:29:57.987637
#7 9.212   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Oct-27 16:29:57.987637
#7 9.213   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Oct-27 16:29:57.987637
#7 9.213   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Oct-27 16:29:57.987637
#7 9.213   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Oct-27 16:29:57.987637
#7 9.213   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Oct-27 16:29:57.987637
#7 9.213   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Oct-27 16:29:57.987637
#7 9.213   rpcsvc-proto
2025-Oct-27 16:29:57.987637
#7 9.215 Suggested packages:
2025-Oct-27 16:29:57.987637
#7 9.215   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Oct-27 16:29:57.987637
#7 9.215   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Oct-27 16:29:57.987637
#7 9.215   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Oct-27 16:29:57.987637
#7 9.215   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Oct-27 16:29:57.987637
#7 9.215   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Oct-27 16:29:57.987637
#7 9.968 The following NEW packages will be installed:
2025-Oct-27 16:29:57.987637
#7 9.968   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Oct-27 16:29:57.987637
#7 9.968   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Oct-27 16:29:57.987637
#7 9.968   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Oct-27 16:29:57.987637
#7 9.968   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Oct-27 16:29:57.987637
#7 9.968   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Oct-27 16:29:57.987637
#7 9.968   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Oct-27 16:29:57.987637
#7 9.969   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Oct-27 16:29:57.987637
#7 9.969   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Oct-27 16:29:57.987637
#7 9.969   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Oct-27 16:29:57.987637
#7 9.969   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Oct-27 16:29:57.987637
#7 9.969   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Oct-27 16:29:57.987637
#7 9.969   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Oct-27 16:29:57.987637
#7 9.969   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Oct-27 16:29:57.987637
#7 9.969   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Oct-27 16:29:57.987637
#7 9.970   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Oct-27 16:29:57.987637
#7 9.970   python3.11-minimal readline-common rpcsvc-proto
2025-Oct-27 16:29:57.987637
#7 16.19 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Oct-27 16:29:57.987637
#7 16.19 Need to get 91.3 MB of archives.
2025-Oct-27 16:29:57.987637
#7 16.19 After this operation, 354 MB of additional disk space will be used.
2025-Oct-27 16:29:57.987637
#7 16.19 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Oct-27 16:29:57.987637
#7 16.21 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Oct-27 16:29:57.987637
#7 16.23 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Oct-27 16:29:57.987637
#7 16.24 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Oct-27 16:29:57.987637
#7 16.26 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:29:57.987637
#7 16.26 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Oct-27 16:29:57.987637
#7 16.26 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Oct-27 16:29:57.987637
#7 16.26 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Oct-27 16:29:57.987637
#7 16.26 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Oct-27 16:29:57.987637
#7 16.26 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Oct-27 16:29:57.987637
#7 16.27 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Oct-27 16:29:57.987637
#7 16.27 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Oct-27 16:29:57.987637
#7 16.27 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Oct-27 16:29:57.987637
#7 16.27 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Oct-27 16:29:57.987637
#7 16.28 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Oct-27 16:29:57.987637
#7 16.28 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Oct-27 16:29:57.987637
#7 16.28 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Oct-27 16:29:57.987637
#7 16.28 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Oct-27 16:29:57.987637
#7 16.29 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Oct-27 16:29:57.987637
#7 16.30 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Oct-27 16:29:57.987637
#7 16.31 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Oct-27 16:29:57.987637
#7 16.31 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Oct-27 16:29:57.987637
#7 16.31 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Oct-27 16:29:57.987637
#7 16.32 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Oct-27 16:29:57.987637
#7 16.32 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Oct-27 16:29:57.987637
#7 16.32 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Oct-27 16:29:57.987637
#7 16.33 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Oct-27 16:29:57.987637
#7 16.35 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Oct-27 16:29:57.987637
#7 16.36 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Oct-27 16:29:57.987637
#7 16.36 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Oct-27 16:29:57.987637
#7 16.36 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Oct-27 16:29:57.987637
#7 16.37 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Oct-27 16:29:57.987637
#7 16.37 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Oct-27 16:29:57.987637
#7 16.38 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Oct-27 16:29:57.987637
#7 16.38 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Oct-27 16:29:57.987637
#7 16.39 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Oct-27 16:29:57.987637
#7 16.40 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Oct-27 16:29:57.987637
#7 16.40 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Oct-27 16:29:57.987637
#7 16.47 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Oct-27 16:29:57.987637
#7 16.48 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Oct-27 16:29:57.987637
#7 16.48 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Oct-27 16:29:57.987637
#7 16.49 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Oct-27 16:29:57.987637
#7 16.49 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Oct-27 16:29:57.987637
#7 16.49 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Oct-27 16:29:57.987637
#7 16.49 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Oct-27 16:29:57.987637
#7 16.49 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Oct-27 16:29:57.987637
#7 16.50 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Oct-27 16:29:57.987637
#7 16.51 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Oct-27 16:29:57.987637
#7 16.53 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Oct-27 16:29:57.987637
#7 16.53 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Oct-27 16:29:57.987637
#7 16.53 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Oct-27 16:29:57.987637
#7 16.55 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Oct-27 16:29:57.987637
#7 16.71 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Oct-27 16:29:57.987637
#7 16.71 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Oct-27 16:29:57.987637
#7 16.71 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.153-1 [2192 kB]
2025-Oct-27 16:29:57.987637
#7 16.73 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Oct-27 16:29:57.987637
#7 16.73 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Oct-27 16:29:57.987637
#7 16.73 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Oct-27 16:29:57.987637
#7 16.73 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Oct-27 16:29:57.987637
#7 16.73 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Oct-27 16:29:57.987637
#7 16.74 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Oct-27 16:29:57.987637
#7 16.76 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Oct-27 16:29:57.987637
#7 16.84 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Oct-27 16:29:57.987637
#7 16.84 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Oct-27 16:29:57.987637
#7 16.84 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Oct-27 16:29:57.987637
#7 16.85 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Oct-27 16:29:57.987637
#7 16.86 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Oct-27 16:29:57.987637
#7 16.86 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Oct-27 16:29:57.987637
#7 16.87 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Oct-27 16:29:57.987637
#7 16.89 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Oct-27 16:29:57.987637
#7 16.89 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Oct-27 16:29:57.987637
#7 16.89 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Oct-27 16:29:57.987637
#7 16.89 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Oct-27 16:29:57.987637
#7 16.89 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Oct-27 16:29:57.987637
#7 16.89 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Oct-27 16:29:57.987637
#7 16.90 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Oct-27 16:29:57.987637
#7 16.90 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Oct-27 16:29:57.987637
#7 16.90 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Oct-27 16:29:57.987637
#7 16.91 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Oct-27 16:29:57.987637
#7 16.91 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Oct-27 16:29:57.987637
#7 16.91 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Oct-27 16:29:57.987637
#7 16.92 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Oct-27 16:29:57.987637
#7 16.92 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Oct-27 16:29:57.987637
#7 16.92 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Oct-27 16:29:57.987637
#7 16.92 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Oct-27 16:29:57.987637
#7 16.92 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Oct-27 16:29:57.987637
#7 16.93 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Oct-27 16:29:57.987637
#7 16.93 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Oct-27 16:29:57.987637
#7 16.93 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Oct-27 16:29:57.987637
#7 16.93 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Oct-27 16:29:57.987637
#7 16.93 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Oct-27 16:29:57.987637
#7 16.94 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Oct-27 16:29:57.987637
#7 16.94 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Oct-27 16:29:57.987637
#7 16.94 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Oct-27 16:29:57.987637
#7 16.94 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Oct-27 16:29:57.987637
#7 16.94 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Oct-27 16:29:57.987637
#7 16.94 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Oct-27 16:29:57.987637
#7 17.19 debconf: delaying package configuration, since apt-utils is not installed
2025-Oct-27 16:29:57.987637
#7 17.24 Fetched 91.3 MB in 7s (13.1 MB/s)
2025-Oct-27 16:29:57.987637
#7 17.28 Selecting previously unselected package libssl3:amd64.
2025-Oct-27 16:29:57.987637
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
(Reading database ... 95%
(Reading database ... 100%
(Reading database ... 6095 files and directories currently installed.)
2025-Oct-27 16:29:57.987637
#7 17.29 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 17.29 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:29:57.987637
#7 17.55 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Oct-27 16:29:57.987637
#7 17.55 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 17.56 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 17.67 Selecting previously unselected package libexpat1:amd64.
2025-Oct-27 16:29:57.987637
#7 17.67 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 17.68 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 17.73 Selecting previously unselected package python3.11-minimal.
2025-Oct-27 16:29:57.987637
#7 17.73 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 17.74 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 17.99 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Oct-27 16:29:57.987637
#7 18.00 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 18.01 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 18.01 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 18.96 Selecting previously unselected package python3-minimal.
2025-Oct-27 16:29:57.987637
#7 18.96 (Reading database ... 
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
2025-Oct-27 16:29:57.987637
#7 18.97 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 18.98 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 19.02 Selecting previously unselected package media-types.
2025-Oct-27 16:29:57.987637
#7 19.02 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Oct-27 16:29:57.987637
#7 19.02 Unpacking media-types (10.0.0) ...
2025-Oct-27 16:29:57.987637
#7 19.06 Selecting previously unselected package libncursesw6:amd64.
2025-Oct-27 16:29:57.987637
#7 19.06 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.07 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:29:57.987637
#7 19.11 Selecting previously unselected package libkrb5support0:amd64.
2025-Oct-27 16:29:57.987637
#7 19.11 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.12 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 19.15 Selecting previously unselected package libk5crypto3:amd64.
2025-Oct-27 16:29:57.987637
#7 19.15 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.16 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 19.20 Selecting previously unselected package libkeyutils1:amd64.
2025-Oct-27 16:29:57.987637
#7 19.20 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.20 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:29:57.987637
#7 19.24 Selecting previously unselected package libkrb5-3:amd64.
2025-Oct-27 16:29:57.987637
#7 19.24 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.24 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 19.32 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Oct-27 16:29:57.987637
#7 19.32 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.32 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 19.37 Selecting previously unselected package libtirpc-common.
2025-Oct-27 16:29:57.987637
#7 19.37 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Oct-27 16:29:57.987637
#7 19.37 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:29:57.987637
#7 19.40 Selecting previously unselected package libtirpc3:amd64.
2025-Oct-27 16:29:57.987637
#7 19.40 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.41 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:29:57.987637
#7 19.45 Selecting previously unselected package libnsl2:amd64.
2025-Oct-27 16:29:57.987637
#7 19.45 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.45 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:29:57.987637
#7 19.49 Selecting previously unselected package readline-common.
2025-Oct-27 16:29:57.987637
#7 19.50 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Oct-27 16:29:57.987637
#7 19.50 Unpacking readline-common (8.2-1.3) ...
2025-Oct-27 16:29:57.987637
#7 19.55 Selecting previously unselected package libreadline8:amd64.
2025-Oct-27 16:29:57.987637
#7 19.55 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.55 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:29:57.987637
#7 19.61 Selecting previously unselected package libsqlite3-0:amd64.
2025-Oct-27 16:29:57.987637
#7 19.61 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.62 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 19.71 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Oct-27 16:29:57.987637
#7 19.71 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.72 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 19.94 Selecting previously unselected package python3.11.
2025-Oct-27 16:29:57.987637
#7 19.95 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 19.95 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 20.01 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Oct-27 16:29:57.987637
#7 20.01 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 20.01 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 20.05 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 20.28 Selecting previously unselected package python3.
2025-Oct-27 16:29:57.987637
#7 20.28 (Reading database ... 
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
2025-Oct-27 16:29:57.987637
#7 20.29 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 20.30 Unpacking python3 (3.11.2-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 20.33 Selecting previously unselected package openssl.
2025-Oct-27 16:29:57.987637
#7 20.33 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 20.33 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:29:57.987637
#7 20.50 Selecting previously unselected package ca-certificates.
2025-Oct-27 16:29:57.987637
#7 20.50 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Oct-27 16:29:57.987637
#7 20.51 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 20.59 Selecting previously unselected package krb5-locales.
2025-Oct-27 16:29:57.987637
#7 20.59 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Oct-27 16:29:57.987637
#7 20.60 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 20.63 Selecting previously unselected package manpages.
2025-Oct-27 16:29:57.987637
#7 20.63 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Oct-27 16:29:57.987637
#7 20.64 Unpacking manpages (6.03-2) ...
2025-Oct-27 16:29:57.987637
#7 20.76 Selecting previously unselected package binutils-common:amd64.
2025-Oct-27 16:29:57.987637
#7 20.76 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 20.77 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.08 Selecting previously unselected package libbinutils:amd64.
2025-Oct-27 16:29:57.987637
#7 21.08 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.08 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.18 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Oct-27 16:29:57.987637
#7 21.18 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.18 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.23 Selecting previously unselected package libctf0:amd64.
2025-Oct-27 16:29:57.987637
#7 21.23 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.23 Unpacking libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.28 Selecting previously unselected package libgprofng0:amd64.
2025-Oct-27 16:29:57.987637
#7 21.28 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.29 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.40 Selecting previously unselected package libjansson4:amd64.
2025-Oct-27 16:29:57.987637
#7 21.40 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.41 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:29:57.987637
#7 21.44 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Oct-27 16:29:57.987637
#7 21.44 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.44 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.72 Selecting previously unselected package binutils.
2025-Oct-27 16:29:57.987637
#7 21.72 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.73 Unpacking binutils (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 21.76 Selecting previously unselected package libisl23:amd64.
2025-Oct-27 16:29:57.987637
#7 21.77 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.77 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:29:57.987637
#7 21.87 Selecting previously unselected package libmpfr6:amd64.
2025-Oct-27 16:29:57.987637
#7 21.87 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.87 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:29:57.987637
#7 21.94 Selecting previously unselected package libmpc3:amd64.
2025-Oct-27 16:29:57.987637
#7 21.95 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.95 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:29:57.987637
#7 21.98 Selecting previously unselected package cpp-12.
2025-Oct-27 16:29:57.987637
#7 21.98 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 21.99 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 22.85 Selecting previously unselected package cpp.
2025-Oct-27 16:29:57.987637
#7 22.85 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 22.85 Unpacking cpp (4:12.2.0-3) ...
2025-Oct-27 16:29:57.987637
#7 22.88 Selecting previously unselected package fonts-dejavu-core.
2025-Oct-27 16:29:57.987637
#7 22.88 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Oct-27 16:29:57.987637
#7 22.88 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:29:57.987637
#7 23.04 Selecting previously unselected package fontconfig-config.
2025-Oct-27 16:29:57.987637
#7 23.04 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.22 Unpacking fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:29:57.987637
#7 23.28 Selecting previously unselected package libcc1-0:amd64.
2025-Oct-27 16:29:57.987637
#7 23.28 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.28 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 23.32 Selecting previously unselected package libgomp1:amd64.
2025-Oct-27 16:29:57.987637
#7 23.32 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.33 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 23.37 Selecting previously unselected package libitm1:amd64.
2025-Oct-27 16:29:57.987637
#7 23.38 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.38 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 23.41 Selecting previously unselected package libatomic1:amd64.
2025-Oct-27 16:29:57.987637
#7 23.42 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.42 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 23.45 Selecting previously unselected package libasan8:amd64.
2025-Oct-27 16:29:57.987637
#7 23.45 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.45 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 23.72 Selecting previously unselected package liblsan0:amd64.
2025-Oct-27 16:29:57.987637
#7 23.72 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.72 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 23.85 Selecting previously unselected package libtsan2:amd64.
2025-Oct-27 16:29:57.987637
#7 23.85 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 23.86 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 24.21 Selecting previously unselected package libubsan1:amd64.
2025-Oct-27 16:29:57.987637
#7 24.21 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 24.22 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 24.33 Selecting previously unselected package libquadmath0:amd64.
2025-Oct-27 16:29:57.987637
#7 24.34 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 24.34 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 24.38 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 24.39 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 24.39 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 24.64 Selecting previously unselected package gcc-12.
2025-Oct-27 16:29:57.987637
#7 24.65 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 24.65 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 25.71 Selecting previously unselected package gcc.
2025-Oct-27 16:29:57.987637
#7 25.71 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 25.72 Unpacking gcc (4:12.2.0-3) ...
2025-Oct-27 16:29:57.987637
#7 25.75 Selecting previously unselected package libc-dev-bin.
2025-Oct-27 16:29:57.987637
#7 25.75 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 25.75 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 25.80 Selecting previously unselected package linux-libc-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 25.80 Preparing to unpack .../33-linux-libc-dev_6.1.153-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 25.80 Unpacking linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:29:57.987637
#7 26.01 Selecting previously unselected package libcrypt-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 26.01 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.02 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:29:57.987637
#7 26.06 Selecting previously unselected package libtirpc-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 26.06 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.07 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:29:57.987637
#7 26.11 Selecting previously unselected package libnsl-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 26.11 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.11 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:29:57.987637
#7 26.15 Selecting previously unselected package rpcsvc-proto.
2025-Oct-27 16:29:57.987637
#7 26.15 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.15 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:29:57.987637
#7 26.20 Selecting previously unselected package libc6-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 26.20 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.20 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 26.47 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Oct-27 16:29:57.987637
#7 26.47 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.47 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 26.77 Selecting previously unselected package g++-12.
2025-Oct-27 16:29:57.987637
#7 26.77 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 26.77 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 27.72 Selecting previously unselected package g++.
2025-Oct-27 16:29:57.987637
#7 27.72 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 27.73 Unpacking g++ (4:12.2.0-3) ...
2025-Oct-27 16:29:57.987637
#7 27.75 Selecting previously unselected package libabsl20220623:amd64.
2025-Oct-27 16:29:57.987637
#7 27.76 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 27.76 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 27.84 Selecting previously unselected package libaom3:amd64.
2025-Oct-27 16:29:57.987637
#7 27.84 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 27.85 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 28.10 Selecting previously unselected package libdav1d6:amd64.
2025-Oct-27 16:29:57.987637
#7 28.11 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.11 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 28.19 Selecting previously unselected package libgav1-1:amd64.
2025-Oct-27 16:29:57.987637
#7 28.19 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.20 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 28.26 Selecting previously unselected package librav1e0:amd64.
2025-Oct-27 16:29:57.987637
#7 28.26 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.27 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:29:57.987637
#7 28.38 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Oct-27 16:29:57.987637
#7 28.39 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.39 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:29:57.987637
#7 28.70 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Oct-27 16:29:57.987637
#7 28.71 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.71 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:29:57.987637
#7 28.77 Selecting previously unselected package libyuv0:amd64.
2025-Oct-27 16:29:57.987637
#7 28.77 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.78 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:29:57.987637
#7 28.83 Selecting previously unselected package libavif15:amd64.
2025-Oct-27 16:29:57.987637
#7 28.84 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.85 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 28.89 Selecting previously unselected package libbrotli1:amd64.
2025-Oct-27 16:29:57.987637
#7 28.89 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.89 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:29:57.987637
#7 28.96 Selecting previously unselected package libbsd0:amd64.
2025-Oct-27 16:29:57.987637
#7 28.96 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 28.97 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:29:57.987637
#7 29.01 Selecting previously unselected package libpng16-16:amd64.
2025-Oct-27 16:29:57.987637
#7 29.02 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.02 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:29:57.987637
#7 29.08 Selecting previously unselected package libfreetype6:amd64.
2025-Oct-27 16:29:57.987637
#7 29.08 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.08 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 29.17 Selecting previously unselected package libfontconfig1:amd64.
2025-Oct-27 16:29:57.987637
#7 29.17 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.17 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:29:57.987637
#7 29.22 Selecting previously unselected package libde265-0:amd64.
2025-Oct-27 16:29:57.987637
#7 29.22 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.23 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 29.29 Selecting previously unselected package libnuma1:amd64.
2025-Oct-27 16:29:57.987637
#7 29.29 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.29 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:29:57.987637
#7 29.33 Selecting previously unselected package libx265-199:amd64.
2025-Oct-27 16:29:57.987637
#7 29.33 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.34 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:29:57.987637
#7 29.53 Selecting previously unselected package libheif1:amd64.
2025-Oct-27 16:29:57.987637
#7 29.54 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.54 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 29.60 Selecting previously unselected package libdeflate0:amd64.
2025-Oct-27 16:29:57.987637
#7 29.60 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.61 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:29:57.987637
#7 29.65 Selecting previously unselected package libjbig0:amd64.
2025-Oct-27 16:29:57.987637
#7 29.65 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.66 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:29:57.987637
#7 29.69 Selecting previously unselected package liblerc4:amd64.
2025-Oct-27 16:29:57.987637
#7 29.69 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.69 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:29:57.987637
#7 29.75 Selecting previously unselected package libwebp7:amd64.
2025-Oct-27 16:29:57.987637
#7 29.75 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.75 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 29.82 Selecting previously unselected package libtiff6:amd64.
2025-Oct-27 16:29:57.987637
#7 29.82 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.82 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:29:57.987637
#7 29.87 Selecting previously unselected package libxau6:amd64.
2025-Oct-27 16:29:57.987637
#7 29.88 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.88 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:29:57.987637
#7 29.92 Selecting previously unselected package libxdmcp6:amd64.
2025-Oct-27 16:29:57.987637
#7 29.92 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.92 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:29:57.987637
#7 29.97 Selecting previously unselected package libxcb1:amd64.
2025-Oct-27 16:29:57.987637
#7 29.97 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 29.97 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:29:57.987637
#7 30.01 Selecting previously unselected package libx11-data.
2025-Oct-27 16:29:57.987637
#7 30.02 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Oct-27 16:29:57.987637
#7 30.02 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 30.11 Selecting previously unselected package libx11-6:amd64.
2025-Oct-27 16:29:57.987637
#7 30.11 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 30.11 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 30.21 Selecting previously unselected package libxpm4:amd64.
2025-Oct-27 16:29:57.987637
#7 30.21 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 30.21 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 30.25 Selecting previously unselected package libgd3:amd64.
2025-Oct-27 16:29:57.987637
#7 30.25 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 30.25 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:29:57.987637
#7 30.30 Selecting previously unselected package libc-devtools.
2025-Oct-27 16:29:57.987637
#7 30.30 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 30.30 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 30.34 Selecting previously unselected package libgpm2:amd64.
2025-Oct-27 16:29:57.987637
#7 30.34 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 30.35 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:29:57.987637
#7 30.37 Selecting previously unselected package make.
2025-Oct-27 16:29:57.987637
#7 30.37 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Oct-27 16:29:57.987637
#7 30.38 Unpacking make (4.3-4.1) ...
2025-Oct-27 16:29:57.987637
#7 30.44 Selecting previously unselected package manpages-dev.
2025-Oct-27 16:29:57.987637
#7 30.45 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Oct-27 16:29:57.987637
#7 30.45 Unpacking manpages-dev (6.03-2) ...
2025-Oct-27 16:29:57.987637
#7 30.78 Setting up media-types (10.0.0) ...
2025-Oct-27 16:29:57.987637
#7 30.79 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 30.79 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 30.80 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Oct-27 16:29:57.987637
#7 30.81 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Oct-27 16:29:57.987637
#7 30.81 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Oct-27 16:29:57.987637
#7 30.82 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Oct-27 16:29:57.987637
#7 30.82 Setting up manpages (6.03-2) ...
2025-Oct-27 16:29:57.987637
#7 30.83 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Oct-27 16:29:57.987637
#7 30.84 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Oct-27 16:29:57.987637
#7 30.84 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 30.85 Setting up binutils-common:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 30.86 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Oct-27 16:29:57.987637
#7 30.87 Setting up linux-libc-dev:amd64 (6.1.153-1) ...
2025-Oct-27 16:29:57.987637
#7 30.87 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 30.88 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 30.89 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Oct-27 16:29:57.987637
#7 30.90 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 30.90 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Oct-27 16:29:57.987637
#7 30.91 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Oct-27 16:29:57.987637
#7 30.91 Setting up libjansson4:amd64 (2.14-2) ...
2025-Oct-27 16:29:57.987637
#7 30.92 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 30.93 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Oct-27 16:29:57.987637
#7 30.94 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Oct-27 16:29:57.987637
#7 30.94 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 30.95 Setting up make (4.3-4.1) ...
2025-Oct-27 16:29:57.987637
#7 30.95 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Oct-27 16:29:57.987637
#7 30.96 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 30.97 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Oct-27 16:29:57.987637
#7 30.97 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Oct-27 16:29:57.987637
#7 30.98 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 30.98 Setting up fonts-dejavu-core (2.37-6) ...
2025-Oct-27 16:29:57.987637
#7 31.02 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 31.03 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Oct-27 16:29:57.987637
#7 31.04 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 31.04 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.05 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.06 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.07 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Oct-27 16:29:57.987637
#7 31.07 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Oct-27 16:29:57.987637
#7 31.09 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Oct-27 16:29:57.987637
#7 31.09 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.10 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 31.10 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.11 Setting up libbinutils:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 31.12 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Oct-27 16:29:57.987637
#7 31.12 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 31.13 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 31.14 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Oct-27 16:29:57.987637
#7 31.15 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Oct-27 16:29:57.987637
#7 31.16 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Oct-27 16:29:57.987637
#7 31.16 Setting up readline-common (8.2-1.3) ...
2025-Oct-27 16:29:57.987637
#7 31.17 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.18 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.18 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.19 Setting up libctf0:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 31.19 Setting up manpages-dev (6.03-2) ...
2025-Oct-27 16:29:57.987637
#7 31.20 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Oct-27 16:29:57.987637
#7 31.20 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.21 Setting up libxcb1:amd64 (1.15-1) ...
2025-Oct-27 16:29:57.987637
#7 31.21 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.22 Setting up fontconfig-config (2.14.1-4) ...
2025-Oct-27 16:29:57.987637
#7 31.36 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:29:57.987637
#7 31.36 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:29:57.987637
#7 31.36 debconf: falling back to frontend: Readline
2025-Oct-27 16:29:57.987637
#7 31.36 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:29:57.987637
#7 31.36 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:29:57.987637
#7 31.36 debconf: falling back to frontend: Teletype
2025-Oct-27 16:29:57.987637
#7 31.62 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Oct-27 16:29:57.987637
#7 31.63 Setting up ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 31.76 debconf: unable to initialize frontend: Dialog
2025-Oct-27 16:29:57.987637
#7 31.76 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Oct-27 16:29:57.987637
#7 31.76 debconf: falling back to frontend: Readline
2025-Oct-27 16:29:57.987637
#7 31.76 debconf: unable to initialize frontend: Readline
2025-Oct-27 16:29:57.987637
#7 31.76 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Oct-27 16:29:57.987637
#7 31.76 debconf: falling back to frontend: Teletype
2025-Oct-27 16:29:57.987637
#7 32.49 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:29:57.987637
#7 33.57 142 added, 0 removed; done.
2025-Oct-27 16:29:57.987637
#7 33.62 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 33.63 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 33.63 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 33.64 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Oct-27 16:29:57.987637
#7 33.65 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Oct-27 16:29:57.987637
#7 33.66 Setting up cpp (4:12.2.0-3) ...
2025-Oct-27 16:29:57.987637
#7 33.68 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Oct-27 16:29:57.987637
#7 33.69 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Oct-27 16:29:57.987637
#7 33.70 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 33.70 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:29:57.987637
#7 33.71 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 33.71 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 33.72 Setting up binutils (2.40-2) ...
2025-Oct-27 16:29:57.987637
#7 33.72 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Oct-27 16:29:57.987637
#7 33.75 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 33.76 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Oct-27 16:29:57.987637
#7 33.77 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Oct-27 16:29:57.987637
#7 33.78 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 33.78 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 33.79 Setting up gcc (4:12.2.0-3) ...
2025-Oct-27 16:29:57.987637
#7 33.82 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Oct-27 16:29:57.987637
#7 33.83 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 33.84 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 33.85 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Oct-27 16:29:57.987637
#7 34.83 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 34.84 Setting up python3 (3.11.2-1+b1) ...
2025-Oct-27 16:29:57.987637
#7 34.85 running python rtupdate hooks for python3.11...
2025-Oct-27 16:29:57.987637
#7 34.85 running python post-rtupdate hooks for python3.11...
2025-Oct-27 16:29:57.987637
#7 34.98 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 34.99 Setting up g++ (4:12.2.0-3) ...
2025-Oct-27 16:29:57.987637
#7 35.00 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Oct-27 16:29:57.987637
#7 35.00 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Oct-27 16:29:57.987637
#7 35.04 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Oct-27 16:29:57.987637
#7 35.05 Updating certificates in /etc/ssl/certs...
2025-Oct-27 16:29:57.987637
#7 35.85 0 added, 0 removed; done.
2025-Oct-27 16:29:57.987637
#7 35.85 Running hooks in /etc/ca-certificates/update.d...
2025-Oct-27 16:29:57.987637
#7 35.85 done.
2025-Oct-27 16:29:57.987637
#7 DONE 36.1s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#8 [4/9] COPY package*.json ./
2025-Oct-27 16:29:57.987637
#8 DONE 0.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#9 [5/9] COPY apps/frontend/package*.json ./apps/frontend/
2025-Oct-27 16:29:57.987637
#9 DONE 0.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#10 [6/9] COPY apps/backend/package*.json ./apps/backend/
2025-Oct-27 16:29:57.987637
#10 DONE 0.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#11 [7/9] RUN npm ci
2025-Oct-27 16:29:57.987637
#11 21.55
2025-Oct-27 16:29:57.987637
#11 21.55 added 282 packages, and audited 285 packages in 21s
2025-Oct-27 16:29:57.987637
#11 21.55
2025-Oct-27 16:29:57.987637
#11 21.55 34 packages are looking for funding
2025-Oct-27 16:29:57.987637
#11 21.55   run `npm fund` for details
2025-Oct-27 16:29:57.987637
#11 21.56
2025-Oct-27 16:29:57.987637
#11 21.56 2 moderate severity vulnerabilities
2025-Oct-27 16:29:57.987637
#11 21.56
2025-Oct-27 16:29:57.987637
#11 21.56 To address all issues, run:
2025-Oct-27 16:29:57.987637
#11 21.56   npm audit fix
2025-Oct-27 16:29:57.987637
#11 21.56
2025-Oct-27 16:29:57.987637
#11 21.56 Run `npm audit` for details.
2025-Oct-27 16:29:57.987637
#11 21.56 npm notice
2025-Oct-27 16:29:57.987637
#11 21.56 npm notice New major version of npm available! 10.9.4 -> 11.6.2
2025-Oct-27 16:29:57.987637
#11 21.56 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.2
2025-Oct-27 16:29:57.987637
#11 21.56 npm notice To update run: npm install -g npm@11.6.2
2025-Oct-27 16:29:57.987637
#11 21.56 npm notice
2025-Oct-27 16:29:57.987637
#11 DONE 22.0s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#12 [8/9] COPY . .
2025-Oct-27 16:29:57.987637
#12 DONE 0.1s
2025-Oct-27 16:29:57.987637
2025-Oct-27 16:29:57.987637
#13 [9/9] RUN npm run build
2025-Oct-27 16:29:57.987637
#13 0.252
2025-Oct-27 16:29:57.987637
#13 0.252 > renting-management-app@1.0.0 build
2025-Oct-27 16:29:57.987637
#13 0.252 > npm run build:frontend && npm run build:backend
2025-Oct-27 16:29:57.987637
#13 0.252
2025-Oct-27 16:29:57.987637
#13 0.408
2025-Oct-27 16:29:57.987637
#13 0.408 > renting-management-app@1.0.0 build:frontend
2025-Oct-27 16:29:57.987637
#13 0.408 > cd apps/frontend && npm run build
2025-Oct-27 16:29:57.987637
#13 0.408
2025-Oct-27 16:29:57.987637
#13 0.635
2025-Oct-27 16:29:57.987637
#13 0.635 > frontend@0.1.0 build
2025-Oct-27 16:29:57.987637
#13 0.635 > next build --turbopack
2025-Oct-27 16:29:57.987637
#13 0.635
2025-Oct-27 16:29:57.987637
#13 1.774 Attention: Next.js now collects completely anonymous telemetry regarding usage.
2025-Oct-27 16:29:57.987637
#13 1.775 This information is used to shape Next.js' roadmap and prioritize features.
2025-Oct-27 16:29:57.987637
#13 1.775 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
2025-Oct-27 16:29:57.987637
#13 1.775 https://nextjs.org/telemetry
2025-Oct-27 16:29:57.987637
#13 1.775
2025-Oct-27 16:29:57.987637
#13 1.888    ▲ Next.js 15.5.4 (Turbopack)
2025-Oct-27 16:29:57.987637
#13 1.888
2025-Oct-27 16:29:57.987637
#13 1.996    Creating an optimized production build ...
2025-Oct-27 16:29:57.987637
#13 5.772 (node:98) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///app/apps/frontend/postcss.config.js is not specified and it doesn't parse as CommonJS.
2025-Oct-27 16:29:57.987637
#13 5.772 Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
2025-Oct-27 16:29:57.987637
#13 5.772 To eliminate this warning, add "type": "module" to /app/apps/frontend/package.json.
2025-Oct-27 16:29:57.987637
#13 5.772 (Use `node --trace-warnings ...` to show where the warning was created)
2025-Oct-27 16:29:57.987637
#13 19.83  ✓ Finished writing to disk in 28ms
2025-Oct-27 16:29:57.987637
#13 19.85
2025-Oct-27 16:29:57.987637
#13 19.85 > Build error occurred
2025-Oct-27 16:29:57.987637
#13 19.85 [Error: Turbopack build failed with 1 errors:
2025-Oct-27 16:29:57.987637
#13 19.85 ./apps/frontend/src/app/globals.css
2025-Oct-27 16:29:57.987637
#13 19.85 Error evaluating Node.js code
2025-Oct-27 16:29:57.987637
#13 19.85 Error: Cannot find module '@tailwindcss/postcss'
2025-Oct-27 16:29:57.987637
#13 19.85 Require stack:
2025-Oct-27 16:29:57.987637
#13 19.85 - /app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js
2025-Oct-27 16:29:57.987637
#13 19.85 - /app/apps/frontend/.next/build/chunks/[turbopack]_runtime.js
2025-Oct-27 16:29:57.987637
#13 19.85 - /app/apps/frontend/.next/postcss.js
2025-Oct-27 16:29:57.987637
#13 19.85     [at Function._resolveFilename (node:internal/modules/cjs/loader:1383:15)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at defaultResolveImpl (node:internal/modules/cjs/loader:1025:19)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1030:22)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at Function._load (node:internal/modules/cjs/loader:1192:37)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at TracingChannel.traceSync (node:diagnostics_channel:328:14)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at wrapModuleLoad (node:internal/modules/cjs/loader:237:24)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at Module.require (node:internal/modules/cjs/loader:1463:12)]
2025-Oct-27 16:29:57.987637
#13 19.85     [at require (node:internal/modules/helpers:147:16)]
2025-Oct-27 16:29:57.987637
#13 19.85     at turbopack:///[turbopack-node]/transforms/postcss.ts:49:25 [/app/apps/frontend/.next/build/chunks/[root-of-the-server]__e053c561._.js:160:33]
2025-Oct-27 16:29:57.987637
#13 19.85     [at <anonymous>]
2025-Oct-27 16:29:57.987637
#13 19.85
2025-Oct-27 16:29:57.987637
#13 19.85 ]
2025-Oct-27 16:29:57.987637
#13 25.94 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:29:57.987637
#13 25.94 npm error code 1
2025-Oct-27 16:29:57.987637
#13 25.94 npm error path /app/apps/frontend
2025-Oct-27 16:29:57.987637
#13 25.94 npm error workspace frontend@0.1.0
2025-Oct-27 16:29:57.987637
#13 25.94 npm error location /app/apps/frontend
2025-Oct-27 16:29:57.987637
#13 25.94 npm error command failed
2025-Oct-27 16:29:57.987637
#13 25.94 npm error command sh -c next build --turbopack
2025-Oct-27 16:29:57.987637
#13 ERROR: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:29:57.987637
------
2025-Oct-27 16:29:57.987637
> [9/9] RUN npm run build:
2025-Oct-27 16:29:57.987637
19.85     [at <anonymous>]
2025-Oct-27 16:29:57.987637
19.85
2025-Oct-27 16:29:57.987637
19.85 ]
2025-Oct-27 16:29:57.987637
25.94 npm error Lifecycle script `build` failed with error:
2025-Oct-27 16:29:57.987637
25.94 npm error code 1
2025-Oct-27 16:29:57.987637
25.94 npm error path /app/apps/frontend
2025-Oct-27 16:29:57.987637
25.94 npm error workspace frontend@0.1.0
2025-Oct-27 16:29:57.987637
25.94 npm error location /app/apps/frontend
2025-Oct-27 16:29:57.987637
25.94 npm error command failed
2025-Oct-27 16:29:57.987637
25.94 npm error command sh -c next build --turbopack
2025-Oct-27 16:29:57.987637
------
2025-Oct-27 16:29:57.987637
Dockerfile:49
2025-Oct-27 16:29:57.987637
--------------------
2025-Oct-27 16:29:57.987637
47 |     ARG NODE_ENV=production
2025-Oct-27 16:29:57.987637
48 |     ENV NODE_ENV=$NODE_ENV
2025-Oct-27 16:29:57.987637
49 | >>> RUN npm run build
2025-Oct-27 16:29:57.987637
50 |
2025-Oct-27 16:29:57.987637
51 |     # Expose port (adjust based on your needs)
2025-Oct-27 16:29:57.987637
--------------------
2025-Oct-27 16:29:57.987637
ERROR: failed to build: failed to solve: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
2025-Oct-27 16:29:57.987637
exit status 1
2025-Oct-27 16:29:58.007329
Deployment failed. Removing the new version of your application.
2025-Oct-27 16:29:58.622146
Gracefully shutting down build container: ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:29:58.939746
[CMD]: docker stop --time=30 ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:29:58.939746
ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:29:59.099481
[CMD]: docker rm -f ukkwkosw80wwokgo04o0gcgs
2025-Oct-27 16:29:59.099481
Error response from daemon: No such container: ukkwkosw80wwokgo04o0gcgs