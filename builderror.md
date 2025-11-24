2025-Nov-24 17:06:32.402944
Oops something is not okay, are you okay? 😢
2025-Nov-24 17:06:32.427770
#0 building with "default" instance using docker driver
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#1 [internal] load build definition from Dockerfile
2025-Nov-24 17:06:32.427770
#1 transferring dockerfile: 1.93kB done
2025-Nov-24 17:06:32.427770
#1 DONE 0.0s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#2 [internal] load metadata for docker.io/library/node:22-slim
2025-Nov-24 17:06:32.427770
#2 DONE 2.1s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#3 [internal] load .dockerignore
2025-Nov-24 17:06:32.427770
#3 transferring context: 163B done
2025-Nov-24 17:06:32.427770
#3 DONE 0.0s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#4 [ 1/11] FROM docker.io/library/node:22-slim@sha256:330fc735268c38d88788c3469a8dff2d0ad834af58569a42c61c47e4578d953b
2025-Nov-24 17:06:32.427770
#4 resolve docker.io/library/node:22-slim@sha256:330fc735268c38d88788c3469a8dff2d0ad834af58569a42c61c47e4578d953b 0.0s done
2025-Nov-24 17:06:32.427770
#4 sha256:64ba3c3c4f07e1943a555334cc177563f166136a47182be6bb9765e9754d1b3b 1.93kB / 1.93kB done
2025-Nov-24 17:06:32.427770
#4 sha256:6a59b0d65a2d0a304adf2d45ef6e11bcad43606c7631e7ee0d83ae3ff5c6529a 6.88kB / 6.88kB done
2025-Nov-24 17:06:32.427770
#4 sha256:330fc735268c38d88788c3469a8dff2d0ad834af58569a42c61c47e4578d953b 6.49kB / 6.49kB done
2025-Nov-24 17:06:32.427770
#4 DONE 0.1s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#5 [internal] load build context
2025-Nov-24 17:06:32.427770
#5 transferring context: 4.19MB 0.1s done
2025-Nov-24 17:06:32.427770
#5 DONE 0.1s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#6 [ 2/11] WORKDIR /app
2025-Nov-24 17:06:32.427770
#6 DONE 0.0s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#7 [ 3/11] RUN apt-get update && apt-get install -y     python3     make     g++     && rm -rf /var/lib/apt/lists/*
2025-Nov-24 17:06:32.427770
#7 3.911 Get:1 http://deb.debian.org/debian bookworm InRelease [151 kB]
2025-Nov-24 17:06:32.427770
#7 3.931 Get:2 http://deb.debian.org/debian bookworm-updates InRelease [55.4 kB]
2025-Nov-24 17:06:32.427770
#7 3.940 Get:3 http://deb.debian.org/debian-security bookworm-security InRelease [48.0 kB]
2025-Nov-24 17:06:32.427770
#7 4.064 Get:4 http://deb.debian.org/debian bookworm/main amd64 Packages [8791 kB]
2025-Nov-24 17:06:32.427770
#7 4.193 Get:5 http://deb.debian.org/debian bookworm-updates/main amd64 Packages [6924 B]
2025-Nov-24 17:06:32.427770
#7 4.274 Get:6 http://deb.debian.org/debian-security bookworm-security/main amd64 Packages [287 kB]
2025-Nov-24 17:06:32.427770
#7 5.576 Fetched 9340 kB in 5s (1718 kB/s)
2025-Nov-24 17:06:32.427770
#7 5.576 Reading package lists...
2025-Nov-24 17:06:32.427770
#7 6.374 Reading package lists...
2025-Nov-24 17:06:32.427770
#7 7.144 Building dependency tree...
2025-Nov-24 17:06:32.427770
#7 7.353 Reading state information...
2025-Nov-24 17:06:32.427770
#7 7.652 The following additional packages will be installed:
2025-Nov-24 17:06:32.427770
#7 7.652   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Nov-24 17:06:32.427770
#7 7.653   cpp-12 fontconfig-config fonts-dejavu-core g++-12 gcc gcc-12 krb5-locales
2025-Nov-24 17:06:32.427770
#7 7.653   libabsl20220623 libaom3 libasan8 libatomic1 libavif15 libbinutils libbrotli1
2025-Nov-24 17:06:32.427770
#7 7.653   libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0 libcrypt-dev
2025-Nov-24 17:06:32.427770
#7 7.653   libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0 libexpat1
2025-Nov-24 17:06:32.427770
#7 7.653   libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3 libgomp1 libgpm2
2025-Nov-24 17:06:32.427770
#7 7.653   libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1 libjansson4 libjbig0
2025-Nov-24 17:06:32.427770
#7 7.653   libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3 libkrb5support0 liblerc4
2025-Nov-24 17:06:32.427770
#7 7.653   liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev libnsl2 libnuma1
2025-Nov-24 17:06:32.427770
#7 7.653   libpng16-16 libpython3-stdlib libpython3.11-minimal libpython3.11-stdlib
2025-Nov-24 17:06:32.427770
#7 7.653   libquadmath0 librav1e0 libreadline8 libsqlite3-0 libssl3 libstdc++-12-dev
2025-Nov-24 17:06:32.427770
#7 7.657   libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev libtirpc3 libtsan2
2025-Nov-24 17:06:32.427770
#7 7.657   libubsan1 libwebp7 libx11-6 libx11-data libx265-199 libxau6 libxcb1
2025-Nov-24 17:06:32.427770
#7 7.657   libxdmcp6 libxpm4 libyuv0 linux-libc-dev manpages manpages-dev media-types
2025-Nov-24 17:06:32.427770
#7 7.657   openssl python3-minimal python3.11 python3.11-minimal readline-common
2025-Nov-24 17:06:32.427770
#7 7.657   rpcsvc-proto
2025-Nov-24 17:06:32.427770
#7 7.657 Suggested packages:
2025-Nov-24 17:06:32.427770
#7 7.657   binutils-doc cpp-doc gcc-12-locales cpp-12-doc g++-multilib g++-12-multilib
2025-Nov-24 17:06:32.427770
#7 7.657   gcc-12-doc gcc-multilib autoconf automake libtool flex bison gdb gcc-doc
2025-Nov-24 17:06:32.427770
#7 7.657   gcc-12-multilib glibc-doc libgd-tools gpm krb5-doc krb5-user
2025-Nov-24 17:06:32.427770
#7 7.657   libstdc++-12-doc make-doc man-browser python3-doc python3-tk python3-venv
2025-Nov-24 17:06:32.427770
#7 7.657   python3.11-venv python3.11-doc binfmt-support readline-doc
2025-Nov-24 17:06:32.427770
#7 8.347 The following NEW packages will be installed:
2025-Nov-24 17:06:32.427770
#7 8.347   binutils binutils-common binutils-x86-64-linux-gnu ca-certificates cpp
2025-Nov-24 17:06:32.427770
#7 8.347   cpp-12 fontconfig-config fonts-dejavu-core g++ g++-12 gcc gcc-12
2025-Nov-24 17:06:32.427770
#7 8.347   krb5-locales libabsl20220623 libaom3 libasan8 libatomic1 libavif15
2025-Nov-24 17:06:32.427770
#7 8.348   libbinutils libbrotli1 libbsd0 libc-dev-bin libc-devtools libc6-dev libcc1-0
2025-Nov-24 17:06:32.427770
#7 8.348   libcrypt-dev libctf-nobfd0 libctf0 libdav1d6 libde265-0 libdeflate0
2025-Nov-24 17:06:32.427770
#7 8.348   libexpat1 libfontconfig1 libfreetype6 libgav1-1 libgcc-12-dev libgd3
2025-Nov-24 17:06:32.427770
#7 8.348   libgomp1 libgpm2 libgprofng0 libgssapi-krb5-2 libheif1 libisl23 libitm1
2025-Nov-24 17:06:32.427770
#7 8.348   libjansson4 libjbig0 libjpeg62-turbo libk5crypto3 libkeyutils1 libkrb5-3
2025-Nov-24 17:06:32.427770
#7 8.348   libkrb5support0 liblerc4 liblsan0 libmpc3 libmpfr6 libncursesw6 libnsl-dev
2025-Nov-24 17:06:32.427770
#7 8.348   libnsl2 libnuma1 libpng16-16 libpython3-stdlib libpython3.11-minimal
2025-Nov-24 17:06:32.427770
#7 8.348   libpython3.11-stdlib libquadmath0 librav1e0 libreadline8 libsqlite3-0
2025-Nov-24 17:06:32.427770
#7 8.348   libssl3 libstdc++-12-dev libsvtav1enc1 libtiff6 libtirpc-common libtirpc-dev
2025-Nov-24 17:06:32.427770
#7 8.349   libtirpc3 libtsan2 libubsan1 libwebp7 libx11-6 libx11-data libx265-199
2025-Nov-24 17:06:32.427770
#7 8.349   libxau6 libxcb1 libxdmcp6 libxpm4 libyuv0 linux-libc-dev make manpages
2025-Nov-24 17:06:32.427770
#7 8.349   manpages-dev media-types openssl python3 python3-minimal python3.11
2025-Nov-24 17:06:32.427770
#7 8.349   python3.11-minimal readline-common rpcsvc-proto
2025-Nov-24 17:06:32.427770
#7 14.53 0 upgraded, 97 newly installed, 0 to remove and 0 not upgraded.
2025-Nov-24 17:06:32.427770
#7 14.53 Need to get 91.3 MB of archives.
2025-Nov-24 17:06:32.427770
#7 14.53 After this operation, 354 MB of additional disk space will be used.
2025-Nov-24 17:06:32.427770
#7 14.53 Get:1 http://deb.debian.org/debian-security bookworm-security/main amd64 libssl3 amd64 3.0.17-1~deb12u3 [2028 kB]
2025-Nov-24 17:06:32.427770
#7 14.57 Get:2 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-minimal amd64 3.11.2-6+deb12u6 [817 kB]
2025-Nov-24 17:06:32.427770
#7 14.58 Get:3 http://deb.debian.org/debian bookworm/main amd64 libexpat1 amd64 2.5.0-1+deb12u2 [99.9 kB]
2025-Nov-24 17:06:32.427770
#7 14.59 Get:4 http://deb.debian.org/debian bookworm/main amd64 python3.11-minimal amd64 3.11.2-6+deb12u6 [2064 kB]
2025-Nov-24 17:06:32.427770
#7 14.61 Get:5 http://deb.debian.org/debian bookworm/main amd64 python3-minimal amd64 3.11.2-1+b1 [26.3 kB]
2025-Nov-24 17:06:32.427770
#7 14.61 Get:6 http://deb.debian.org/debian bookworm/main amd64 media-types all 10.0.0 [26.1 kB]
2025-Nov-24 17:06:32.427770
#7 14.61 Get:7 http://deb.debian.org/debian bookworm/main amd64 libncursesw6 amd64 6.4-4 [134 kB]
2025-Nov-24 17:06:32.427770
#7 14.61 Get:8 http://deb.debian.org/debian bookworm/main amd64 libkrb5support0 amd64 1.20.1-2+deb12u4 [33.2 kB]
2025-Nov-24 17:06:32.427770
#7 14.62 Get:9 http://deb.debian.org/debian bookworm/main amd64 libk5crypto3 amd64 1.20.1-2+deb12u4 [79.8 kB]
2025-Nov-24 17:06:32.427770
#7 14.62 Get:10 http://deb.debian.org/debian bookworm/main amd64 libkeyutils1 amd64 1.6.3-2 [8808 B]
2025-Nov-24 17:06:32.427770
#7 14.63 Get:11 http://deb.debian.org/debian bookworm/main amd64 libkrb5-3 amd64 1.20.1-2+deb12u4 [334 kB]
2025-Nov-24 17:06:32.427770
#7 14.63 Get:12 http://deb.debian.org/debian bookworm/main amd64 libgssapi-krb5-2 amd64 1.20.1-2+deb12u4 [135 kB]
2025-Nov-24 17:06:32.427770
#7 14.64 Get:13 http://deb.debian.org/debian bookworm/main amd64 libtirpc-common all 1.3.3+ds-1 [14.0 kB]
2025-Nov-24 17:06:32.427770
#7 14.64 Get:14 http://deb.debian.org/debian bookworm/main amd64 libtirpc3 amd64 1.3.3+ds-1 [85.2 kB]
2025-Nov-24 17:06:32.427770
#7 14.65 Get:15 http://deb.debian.org/debian bookworm/main amd64 libnsl2 amd64 1.3.0-2 [39.5 kB]
2025-Nov-24 17:06:32.427770
#7 14.65 Get:16 http://deb.debian.org/debian bookworm/main amd64 readline-common all 8.2-1.3 [69.0 kB]
2025-Nov-24 17:06:32.427770
#7 14.65 Get:17 http://deb.debian.org/debian bookworm/main amd64 libreadline8 amd64 8.2-1.3 [166 kB]
2025-Nov-24 17:06:32.427770
#7 14.65 Get:18 http://deb.debian.org/debian bookworm/main amd64 libsqlite3-0 amd64 3.40.1-2+deb12u2 [839 kB]
2025-Nov-24 17:06:32.427770
#7 14.67 Get:19 http://deb.debian.org/debian bookworm/main amd64 libpython3.11-stdlib amd64 3.11.2-6+deb12u6 [1798 kB]
2025-Nov-24 17:06:32.427770
#7 14.69 Get:20 http://deb.debian.org/debian bookworm/main amd64 python3.11 amd64 3.11.2-6+deb12u6 [573 kB]
2025-Nov-24 17:06:32.427770
#7 14.70 Get:21 http://deb.debian.org/debian bookworm/main amd64 libpython3-stdlib amd64 3.11.2-1+b1 [9312 B]
2025-Nov-24 17:06:32.427770
#7 14.70 Get:22 http://deb.debian.org/debian bookworm/main amd64 python3 amd64 3.11.2-1+b1 [26.3 kB]
2025-Nov-24 17:06:32.427770
#7 14.71 Get:23 http://deb.debian.org/debian-security bookworm-security/main amd64 openssl amd64 3.0.17-1~deb12u3 [1434 kB]
2025-Nov-24 17:06:32.427770
#7 14.72 Get:24 http://deb.debian.org/debian bookworm/main amd64 ca-certificates all 20230311+deb12u1 [155 kB]
2025-Nov-24 17:06:32.427770
#7 14.72 Get:25 http://deb.debian.org/debian bookworm/main amd64 krb5-locales all 1.20.1-2+deb12u4 [63.4 kB]
2025-Nov-24 17:06:32.427770
#7 14.72 Get:26 http://deb.debian.org/debian bookworm/main amd64 manpages all 6.03-2 [1332 kB]
2025-Nov-24 17:06:32.427770
#7 14.74 Get:27 http://deb.debian.org/debian bookworm/main amd64 binutils-common amd64 2.40-2 [2487 kB]
2025-Nov-24 17:06:32.427770
#7 14.76 Get:28 http://deb.debian.org/debian bookworm/main amd64 libbinutils amd64 2.40-2 [572 kB]
2025-Nov-24 17:06:32.427770
#7 14.77 Get:29 http://deb.debian.org/debian bookworm/main amd64 libctf-nobfd0 amd64 2.40-2 [153 kB]
2025-Nov-24 17:06:32.427770
#7 14.77 Get:30 http://deb.debian.org/debian bookworm/main amd64 libctf0 amd64 2.40-2 [89.8 kB]
2025-Nov-24 17:06:32.427770
#7 14.77 Get:31 http://deb.debian.org/debian bookworm/main amd64 libgprofng0 amd64 2.40-2 [812 kB]
2025-Nov-24 17:06:32.427770
#7 14.78 Get:32 http://deb.debian.org/debian bookworm/main amd64 libjansson4 amd64 2.14-2 [40.8 kB]
2025-Nov-24 17:06:32.427770
#7 14.78 Get:33 http://deb.debian.org/debian bookworm/main amd64 binutils-x86-64-linux-gnu amd64 2.40-2 [2246 kB]
2025-Nov-24 17:06:32.427770
#7 14.81 Get:34 http://deb.debian.org/debian bookworm/main amd64 binutils amd64 2.40-2 [65.0 kB]
2025-Nov-24 17:06:32.427770
#7 14.81 Get:35 http://deb.debian.org/debian bookworm/main amd64 libisl23 amd64 0.25-1.1 [683 kB]
2025-Nov-24 17:06:32.427770
#7 14.82 Get:36 http://deb.debian.org/debian bookworm/main amd64 libmpfr6 amd64 4.2.0-1 [701 kB]
2025-Nov-24 17:06:32.427770
#7 14.82 Get:37 http://deb.debian.org/debian bookworm/main amd64 libmpc3 amd64 1.3.1-1 [51.5 kB]
2025-Nov-24 17:06:32.427770
#7 14.83 Get:38 http://deb.debian.org/debian bookworm/main amd64 cpp-12 amd64 12.2.0-14+deb12u1 [9768 kB]
2025-Nov-24 17:06:32.427770
#7 14.90 Get:39 http://deb.debian.org/debian bookworm/main amd64 cpp amd64 4:12.2.0-3 [6836 B]
2025-Nov-24 17:06:32.427770
#7 14.90 Get:40 http://deb.debian.org/debian bookworm/main amd64 fonts-dejavu-core all 2.37-6 [1068 kB]
2025-Nov-24 17:06:32.427770
#7 14.90 Get:41 http://deb.debian.org/debian bookworm/main amd64 fontconfig-config amd64 2.14.1-4 [315 kB]
2025-Nov-24 17:06:32.427770
#7 14.91 Get:42 http://deb.debian.org/debian bookworm/main amd64 libcc1-0 amd64 12.2.0-14+deb12u1 [41.7 kB]
2025-Nov-24 17:06:32.427770
#7 14.91 Get:43 http://deb.debian.org/debian bookworm/main amd64 libgomp1 amd64 12.2.0-14+deb12u1 [116 kB]
2025-Nov-24 17:06:32.427770
#7 14.91 Get:44 http://deb.debian.org/debian bookworm/main amd64 libitm1 amd64 12.2.0-14+deb12u1 [26.1 kB]
2025-Nov-24 17:06:32.427770
#7 14.91 Get:45 http://deb.debian.org/debian bookworm/main amd64 libatomic1 amd64 12.2.0-14+deb12u1 [9376 B]
2025-Nov-24 17:06:32.427770
#7 14.91 Get:46 http://deb.debian.org/debian bookworm/main amd64 libasan8 amd64 12.2.0-14+deb12u1 [2193 kB]
2025-Nov-24 17:06:32.427770
#7 14.93 Get:47 http://deb.debian.org/debian bookworm/main amd64 liblsan0 amd64 12.2.0-14+deb12u1 [969 kB]
2025-Nov-24 17:06:32.427770
#7 14.94 Get:48 http://deb.debian.org/debian bookworm/main amd64 libtsan2 amd64 12.2.0-14+deb12u1 [2197 kB]
2025-Nov-24 17:06:32.427770
#7 14.96 Get:49 http://deb.debian.org/debian bookworm/main amd64 libubsan1 amd64 12.2.0-14+deb12u1 [883 kB]
2025-Nov-24 17:06:32.427770
#7 14.97 Get:50 http://deb.debian.org/debian bookworm/main amd64 libquadmath0 amd64 12.2.0-14+deb12u1 [145 kB]
2025-Nov-24 17:06:32.427770
#7 14.97 Get:51 http://deb.debian.org/debian bookworm/main amd64 libgcc-12-dev amd64 12.2.0-14+deb12u1 [2437 kB]
2025-Nov-24 17:06:32.427770
#7 14.99 Get:52 http://deb.debian.org/debian bookworm/main amd64 gcc-12 amd64 12.2.0-14+deb12u1 [19.3 MB]
2025-Nov-24 17:06:32.427770
#7 15.15 Get:53 http://deb.debian.org/debian bookworm/main amd64 gcc amd64 4:12.2.0-3 [5216 B]
2025-Nov-24 17:06:32.427770
#7 15.15 Get:54 http://deb.debian.org/debian bookworm/main amd64 libc-dev-bin amd64 2.36-9+deb12u13 [47.4 kB]
2025-Nov-24 17:06:32.427770
#7 15.15 Get:55 http://deb.debian.org/debian-security bookworm-security/main amd64 linux-libc-dev amd64 6.1.158-1 [2204 kB]
2025-Nov-24 17:06:32.427770
#7 15.17 Get:56 http://deb.debian.org/debian bookworm/main amd64 libcrypt-dev amd64 1:4.4.33-2 [118 kB]
2025-Nov-24 17:06:32.427770
#7 15.17 Get:57 http://deb.debian.org/debian bookworm/main amd64 libtirpc-dev amd64 1.3.3+ds-1 [191 kB]
2025-Nov-24 17:06:32.427770
#7 15.17 Get:58 http://deb.debian.org/debian bookworm/main amd64 libnsl-dev amd64 1.3.0-2 [66.4 kB]
2025-Nov-24 17:06:32.427770
#7 15.17 Get:59 http://deb.debian.org/debian bookworm/main amd64 rpcsvc-proto amd64 1.4.3-1 [63.3 kB]
2025-Nov-24 17:06:32.427770
#7 15.17 Get:60 http://deb.debian.org/debian bookworm/main amd64 libc6-dev amd64 2.36-9+deb12u13 [1904 kB]
2025-Nov-24 17:06:32.427770
#7 15.19 Get:61 http://deb.debian.org/debian bookworm/main amd64 libstdc++-12-dev amd64 12.2.0-14+deb12u1 [2047 kB]
2025-Nov-24 17:06:32.427770
#7 15.21 Get:62 http://deb.debian.org/debian bookworm/main amd64 g++-12 amd64 12.2.0-14+deb12u1 [10.7 MB]
2025-Nov-24 17:06:32.427770
#7 15.29 Get:63 http://deb.debian.org/debian bookworm/main amd64 g++ amd64 4:12.2.0-3 [1356 B]
2025-Nov-24 17:06:32.427770
#7 15.29 Get:64 http://deb.debian.org/debian bookworm/main amd64 libabsl20220623 amd64 20220623.1-1+deb12u2 [391 kB]
2025-Nov-24 17:06:32.427770
#7 15.29 Get:65 http://deb.debian.org/debian bookworm/main amd64 libaom3 amd64 3.6.0-1+deb12u2 [1850 kB]
2025-Nov-24 17:06:32.427770
#7 15.30 Get:66 http://deb.debian.org/debian bookworm/main amd64 libdav1d6 amd64 1.0.0-2+deb12u1 [513 kB]
2025-Nov-24 17:06:32.427770
#7 15.31 Get:67 http://deb.debian.org/debian bookworm/main amd64 libgav1-1 amd64 0.18.0-1+b1 [332 kB]
2025-Nov-24 17:06:32.427770
#7 15.31 Get:68 http://deb.debian.org/debian bookworm/main amd64 librav1e0 amd64 0.5.1-6 [763 kB]
2025-Nov-24 17:06:32.427770
#7 15.32 Get:69 http://deb.debian.org/debian bookworm/main amd64 libsvtav1enc1 amd64 1.4.1+dfsg-1 [2121 kB]
2025-Nov-24 17:06:32.427770
#7 15.33 Get:70 http://deb.debian.org/debian bookworm/main amd64 libjpeg62-turbo amd64 1:2.1.5-2 [166 kB]
2025-Nov-24 17:06:32.427770
#7 15.33 Get:71 http://deb.debian.org/debian bookworm/main amd64 libyuv0 amd64 0.0~git20230123.b2528b0-1 [168 kB]
2025-Nov-24 17:06:32.427770
#7 15.34 Get:72 http://deb.debian.org/debian bookworm/main amd64 libavif15 amd64 0.11.1-1+deb12u1 [94.4 kB]
2025-Nov-24 17:06:32.427770
#7 15.34 Get:73 http://deb.debian.org/debian bookworm/main amd64 libbrotli1 amd64 1.0.9-2+b6 [275 kB]
2025-Nov-24 17:06:32.427770
#7 15.34 Get:74 http://deb.debian.org/debian bookworm/main amd64 libbsd0 amd64 0.11.7-2 [117 kB]
2025-Nov-24 17:06:32.427770
#7 15.34 Get:75 http://deb.debian.org/debian bookworm/main amd64 libpng16-16 amd64 1.6.39-2 [276 kB]
2025-Nov-24 17:06:32.427770
#7 15.34 Get:76 http://deb.debian.org/debian bookworm/main amd64 libfreetype6 amd64 2.12.1+dfsg-5+deb12u4 [398 kB]
2025-Nov-24 17:06:32.427770
#7 15.35 Get:77 http://deb.debian.org/debian bookworm/main amd64 libfontconfig1 amd64 2.14.1-4 [386 kB]
2025-Nov-24 17:06:32.427770
#7 15.35 Get:78 http://deb.debian.org/debian bookworm/main amd64 libde265-0 amd64 1.0.11-1+deb12u2 [185 kB]
2025-Nov-24 17:06:32.427770
#7 15.35 Get:79 http://deb.debian.org/debian bookworm/main amd64 libnuma1 amd64 2.0.16-1 [21.0 kB]
2025-Nov-24 17:06:32.427770
#7 15.35 Get:80 http://deb.debian.org/debian bookworm/main amd64 libx265-199 amd64 3.5-2+b1 [1150 kB]
2025-Nov-24 17:06:32.427770
#7 15.36 Get:81 http://deb.debian.org/debian bookworm/main amd64 libheif1 amd64 1.15.1-1+deb12u1 [215 kB]
2025-Nov-24 17:06:32.427770
#7 15.36 Get:82 http://deb.debian.org/debian bookworm/main amd64 libdeflate0 amd64 1.14-1 [61.4 kB]
2025-Nov-24 17:06:32.427770
#7 15.36 Get:83 http://deb.debian.org/debian bookworm/main amd64 libjbig0 amd64 2.1-6.1 [31.7 kB]
2025-Nov-24 17:06:32.427770
#7 15.36 Get:84 http://deb.debian.org/debian bookworm/main amd64 liblerc4 amd64 4.0.0+ds-2 [170 kB]
2025-Nov-24 17:06:32.427770
#7 15.36 Get:85 http://deb.debian.org/debian bookworm/main amd64 libwebp7 amd64 1.2.4-0.2+deb12u1 [286 kB]
2025-Nov-24 17:06:32.427770
#7 15.37 Get:86 http://deb.debian.org/debian-security bookworm-security/main amd64 libtiff6 amd64 4.5.0-6+deb12u3 [316 kB]
2025-Nov-24 17:06:32.427770
#7 15.37 Get:87 http://deb.debian.org/debian bookworm/main amd64 libxau6 amd64 1:1.0.9-1 [19.7 kB]
2025-Nov-24 17:06:32.427770
#7 15.37 Get:88 http://deb.debian.org/debian bookworm/main amd64 libxdmcp6 amd64 1:1.1.2-3 [26.3 kB]
2025-Nov-24 17:06:32.427770
#7 15.37 Get:89 http://deb.debian.org/debian bookworm/main amd64 libxcb1 amd64 1.15-1 [144 kB]
2025-Nov-24 17:06:32.427770
#7 15.37 Get:90 http://deb.debian.org/debian bookworm/main amd64 libx11-data all 2:1.8.4-2+deb12u2 [292 kB]
2025-Nov-24 17:06:32.427770
#7 15.37 Get:91 http://deb.debian.org/debian bookworm/main amd64 libx11-6 amd64 2:1.8.4-2+deb12u2 [760 kB]
2025-Nov-24 17:06:32.427770
#7 15.38 Get:92 http://deb.debian.org/debian bookworm/main amd64 libxpm4 amd64 1:3.5.12-1.1+deb12u1 [48.6 kB]
2025-Nov-24 17:06:32.427770
#7 15.38 Get:93 http://deb.debian.org/debian bookworm/main amd64 libgd3 amd64 2.3.3-9 [124 kB]
2025-Nov-24 17:06:32.427770
#7 15.38 Get:94 http://deb.debian.org/debian bookworm/main amd64 libc-devtools amd64 2.36-9+deb12u13 [55.0 kB]
2025-Nov-24 17:06:32.427770
#7 15.38 Get:95 http://deb.debian.org/debian bookworm/main amd64 libgpm2 amd64 1.20.7-10+b1 [14.2 kB]
2025-Nov-24 17:06:32.427770
#7 15.38 Get:96 http://deb.debian.org/debian bookworm/main amd64 make amd64 4.3-4.1 [396 kB]
2025-Nov-24 17:06:32.427770
#7 15.39 Get:97 http://deb.debian.org/debian bookworm/main amd64 manpages-dev all 6.03-2 [2030 kB]
2025-Nov-24 17:06:32.427770
#7 15.64 debconf: delaying package configuration, since apt-utils is not installed
2025-Nov-24 17:06:32.427770
#7 15.68 Fetched 91.3 MB in 7s (13.0 MB/s)
2025-Nov-24 17:06:32.427770
#7 15.72 Selecting previously unselected package libssl3:amd64.
2025-Nov-24 17:06:32.427770
#7 15.72 (Reading database ... 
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
2025-Nov-24 17:06:32.427770
#7 15.73 Preparing to unpack .../libssl3_3.0.17-1~deb12u3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 15.73 Unpacking libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Nov-24 17:06:32.427770
#7 15.94 Selecting previously unselected package libpython3.11-minimal:amd64.
2025-Nov-24 17:06:32.427770
#7 15.95 Preparing to unpack .../libpython3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 15.95 Unpacking libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 16.06 Selecting previously unselected package libexpat1:amd64.
2025-Nov-24 17:06:32.427770
#7 16.06 Preparing to unpack .../libexpat1_2.5.0-1+deb12u2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 16.06 Unpacking libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 16.11 Selecting previously unselected package python3.11-minimal.
2025-Nov-24 17:06:32.427770
#7 16.11 Preparing to unpack .../python3.11-minimal_3.11.2-6+deb12u6_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 16.12 Unpacking python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 16.36 Setting up libssl3:amd64 (3.0.17-1~deb12u3) ...
2025-Nov-24 17:06:32.427770
#7 16.37 Setting up libpython3.11-minimal:amd64 (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 16.39 Setting up libexpat1:amd64 (2.5.0-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 16.40 Setting up python3.11-minimal (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 17.47 Selecting previously unselected package python3-minimal.
2025-Nov-24 17:06:32.427770
#7 17.47 (Reading database ... 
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
2025-Nov-24 17:06:32.427770
#7 17.49 Preparing to unpack .../00-python3-minimal_3.11.2-1+b1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.49 Unpacking python3-minimal (3.11.2-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 17.53 Selecting previously unselected package media-types.
2025-Nov-24 17:06:32.427770
#7 17.53 Preparing to unpack .../01-media-types_10.0.0_all.deb ...
2025-Nov-24 17:06:32.427770
#7 17.53 Unpacking media-types (10.0.0) ...
2025-Nov-24 17:06:32.427770
#7 17.56 Selecting previously unselected package libncursesw6:amd64.
2025-Nov-24 17:06:32.427770
#7 17.56 Preparing to unpack .../02-libncursesw6_6.4-4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.56 Unpacking libncursesw6:amd64 (6.4-4) ...
2025-Nov-24 17:06:32.427770
#7 17.62 Selecting previously unselected package libkrb5support0:amd64.
2025-Nov-24 17:06:32.427770
#7 17.62 Preparing to unpack .../03-libkrb5support0_1.20.1-2+deb12u4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.62 Unpacking libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 17.66 Selecting previously unselected package libk5crypto3:amd64.
2025-Nov-24 17:06:32.427770
#7 17.66 Preparing to unpack .../04-libk5crypto3_1.20.1-2+deb12u4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.66 Unpacking libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 17.71 Selecting previously unselected package libkeyutils1:amd64.
2025-Nov-24 17:06:32.427770
#7 17.71 Preparing to unpack .../05-libkeyutils1_1.6.3-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.72 Unpacking libkeyutils1:amd64 (1.6.3-2) ...
2025-Nov-24 17:06:32.427770
#7 17.76 Selecting previously unselected package libkrb5-3:amd64.
2025-Nov-24 17:06:32.427770
#7 17.76 Preparing to unpack .../06-libkrb5-3_1.20.1-2+deb12u4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.77 Unpacking libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 17.84 Selecting previously unselected package libgssapi-krb5-2:amd64.
2025-Nov-24 17:06:32.427770
#7 17.84 Preparing to unpack .../07-libgssapi-krb5-2_1.20.1-2+deb12u4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.84 Unpacking libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 17.88 Selecting previously unselected package libtirpc-common.
2025-Nov-24 17:06:32.427770
#7 17.88 Preparing to unpack .../08-libtirpc-common_1.3.3+ds-1_all.deb ...
2025-Nov-24 17:06:32.427770
#7 17.89 Unpacking libtirpc-common (1.3.3+ds-1) ...
2025-Nov-24 17:06:32.427770
#7 17.91 Selecting previously unselected package libtirpc3:amd64.
2025-Nov-24 17:06:32.427770
#7 17.92 Preparing to unpack .../09-libtirpc3_1.3.3+ds-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.92 Unpacking libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Nov-24 17:06:32.427770
#7 17.97 Selecting previously unselected package libnsl2:amd64.
2025-Nov-24 17:06:32.427770
#7 17.97 Preparing to unpack .../10-libnsl2_1.3.0-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 17.97 Unpacking libnsl2:amd64 (1.3.0-2) ...
2025-Nov-24 17:06:32.427770
#7 18.01 Selecting previously unselected package readline-common.
2025-Nov-24 17:06:32.427770
#7 18.01 Preparing to unpack .../11-readline-common_8.2-1.3_all.deb ...
2025-Nov-24 17:06:32.427770
#7 18.01 Unpacking readline-common (8.2-1.3) ...
2025-Nov-24 17:06:32.427770
#7 18.07 Selecting previously unselected package libreadline8:amd64.
2025-Nov-24 17:06:32.427770
#7 18.07 Preparing to unpack .../12-libreadline8_8.2-1.3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.08 Unpacking libreadline8:amd64 (8.2-1.3) ...
2025-Nov-24 17:06:32.427770
#7 18.12 Selecting previously unselected package libsqlite3-0:amd64.
2025-Nov-24 17:06:32.427770
#7 18.12 Preparing to unpack .../13-libsqlite3-0_3.40.1-2+deb12u2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.13 Unpacking libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 18.21 Selecting previously unselected package libpython3.11-stdlib:amd64.
2025-Nov-24 17:06:32.427770
#7 18.21 Preparing to unpack .../14-libpython3.11-stdlib_3.11.2-6+deb12u6_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.22 Unpacking libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 18.47 Selecting previously unselected package python3.11.
2025-Nov-24 17:06:32.427770
#7 18.47 Preparing to unpack .../15-python3.11_3.11.2-6+deb12u6_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.47 Unpacking python3.11 (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 18.52 Selecting previously unselected package libpython3-stdlib:amd64.
2025-Nov-24 17:06:32.427770
#7 18.52 Preparing to unpack .../16-libpython3-stdlib_3.11.2-1+b1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.52 Unpacking libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 18.56 Setting up python3-minimal (3.11.2-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 18.78 Selecting previously unselected package python3.
2025-Nov-24 17:06:32.427770
#7 18.78 (Reading database ... 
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
2025-Nov-24 17:06:32.427770
#7 18.79 Preparing to unpack .../00-python3_3.11.2-1+b1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.80 Unpacking python3 (3.11.2-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 18.83 Selecting previously unselected package openssl.
2025-Nov-24 17:06:32.427770
#7 18.84 Preparing to unpack .../01-openssl_3.0.17-1~deb12u3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 18.84 Unpacking openssl (3.0.17-1~deb12u3) ...
2025-Nov-24 17:06:32.427770
#7 18.99 Selecting previously unselected package ca-certificates.
2025-Nov-24 17:06:32.427770
#7 18.99 Preparing to unpack .../02-ca-certificates_20230311+deb12u1_all.deb ...
2025-Nov-24 17:06:32.427770
#7 19.00 Unpacking ca-certificates (20230311+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 19.06 Selecting previously unselected package krb5-locales.
2025-Nov-24 17:06:32.427770
#7 19.07 Preparing to unpack .../03-krb5-locales_1.20.1-2+deb12u4_all.deb ...
2025-Nov-24 17:06:32.427770
#7 19.07 Unpacking krb5-locales (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 19.11 Selecting previously unselected package manpages.
2025-Nov-24 17:06:32.427770
#7 19.11 Preparing to unpack .../04-manpages_6.03-2_all.deb ...
2025-Nov-24 17:06:32.427770
#7 19.11 Unpacking manpages (6.03-2) ...
2025-Nov-24 17:06:32.427770
#7 19.25 Selecting previously unselected package binutils-common:amd64.
2025-Nov-24 17:06:32.427770
#7 19.25 Preparing to unpack .../05-binutils-common_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.26 Unpacking binutils-common:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 19.53 Selecting previously unselected package libbinutils:amd64.
2025-Nov-24 17:06:32.427770
#7 19.53 Preparing to unpack .../06-libbinutils_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.54 Unpacking libbinutils:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 19.64 Selecting previously unselected package libctf-nobfd0:amd64.
2025-Nov-24 17:06:32.427770
#7 19.64 Preparing to unpack .../07-libctf-nobfd0_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.64 Unpacking libctf-nobfd0:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 19.70 Selecting previously unselected package libctf0:amd64.
2025-Nov-24 17:06:32.427770
#7 19.70 Preparing to unpack .../08-libctf0_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.70 Unpacking libctf0:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 19.74 Selecting previously unselected package libgprofng0:amd64.
2025-Nov-24 17:06:32.427770
#7 19.75 Preparing to unpack .../09-libgprofng0_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.75 Unpacking libgprofng0:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 19.88 Selecting previously unselected package libjansson4:amd64.
2025-Nov-24 17:06:32.427770
#7 19.88 Preparing to unpack .../10-libjansson4_2.14-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.88 Unpacking libjansson4:amd64 (2.14-2) ...
2025-Nov-24 17:06:32.427770
#7 19.92 Selecting previously unselected package binutils-x86-64-linux-gnu.
2025-Nov-24 17:06:32.427770
#7 19.92 Preparing to unpack .../11-binutils-x86-64-linux-gnu_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 19.92 Unpacking binutils-x86-64-linux-gnu (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 20.21 Selecting previously unselected package binutils.
2025-Nov-24 17:06:32.427770
#7 20.21 Preparing to unpack .../12-binutils_2.40-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 20.21 Unpacking binutils (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 20.26 Selecting previously unselected package libisl23:amd64.
2025-Nov-24 17:06:32.427770
#7 20.26 Preparing to unpack .../13-libisl23_0.25-1.1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 20.26 Unpacking libisl23:amd64 (0.25-1.1) ...
2025-Nov-24 17:06:32.427770
#7 20.36 Selecting previously unselected package libmpfr6:amd64.
2025-Nov-24 17:06:32.427770
#7 20.36 Preparing to unpack .../14-libmpfr6_4.2.0-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 20.37 Unpacking libmpfr6:amd64 (4.2.0-1) ...
2025-Nov-24 17:06:32.427770
#7 20.44 Selecting previously unselected package libmpc3:amd64.
2025-Nov-24 17:06:32.427770
#7 20.44 Preparing to unpack .../15-libmpc3_1.3.1-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 20.45 Unpacking libmpc3:amd64 (1.3.1-1) ...
2025-Nov-24 17:06:32.427770
#7 20.48 Selecting previously unselected package cpp-12.
2025-Nov-24 17:06:32.427770
#7 20.48 Preparing to unpack .../16-cpp-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 20.48 Unpacking cpp-12 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 21.36 Selecting previously unselected package cpp.
2025-Nov-24 17:06:32.427770
#7 21.36 Preparing to unpack .../17-cpp_4%3a12.2.0-3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 21.37 Unpacking cpp (4:12.2.0-3) ...
2025-Nov-24 17:06:32.427770
#7 21.40 Selecting previously unselected package fonts-dejavu-core.
2025-Nov-24 17:06:32.427770
#7 21.41 Preparing to unpack .../18-fonts-dejavu-core_2.37-6_all.deb ...
2025-Nov-24 17:06:32.427770
#7 21.41 Unpacking fonts-dejavu-core (2.37-6) ...
2025-Nov-24 17:06:32.427770
#7 21.56 Selecting previously unselected package fontconfig-config.
2025-Nov-24 17:06:32.427770
#7 21.57 Preparing to unpack .../19-fontconfig-config_2.14.1-4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 21.78 Unpacking fontconfig-config (2.14.1-4) ...
2025-Nov-24 17:06:32.427770
#7 21.83 Selecting previously unselected package libcc1-0:amd64.
2025-Nov-24 17:06:32.427770
#7 21.84 Preparing to unpack .../20-libcc1-0_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 21.84 Unpacking libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 21.87 Selecting previously unselected package libgomp1:amd64.
2025-Nov-24 17:06:32.427770
#7 21.87 Preparing to unpack .../21-libgomp1_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 21.88 Unpacking libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 21.93 Selecting previously unselected package libitm1:amd64.
2025-Nov-24 17:06:32.427770
#7 21.93 Preparing to unpack .../22-libitm1_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 21.93 Unpacking libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 21.97 Selecting previously unselected package libatomic1:amd64.
2025-Nov-24 17:06:32.427770
#7 21.97 Preparing to unpack .../23-libatomic1_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 21.98 Unpacking libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 22.00 Selecting previously unselected package libasan8:amd64.
2025-Nov-24 17:06:32.427770
#7 22.01 Preparing to unpack .../24-libasan8_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 22.01 Unpacking libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 22.27 Selecting previously unselected package liblsan0:amd64.
2025-Nov-24 17:06:32.427770
#7 22.27 Preparing to unpack .../25-liblsan0_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 22.28 Unpacking liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 22.41 Selecting previously unselected package libtsan2:amd64.
2025-Nov-24 17:06:32.427770
#7 22.41 Preparing to unpack .../26-libtsan2_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 22.42 Unpacking libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 22.67 Selecting previously unselected package libubsan1:amd64.
2025-Nov-24 17:06:32.427770
#7 22.67 Preparing to unpack .../27-libubsan1_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 22.68 Unpacking libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 22.80 Selecting previously unselected package libquadmath0:amd64.
2025-Nov-24 17:06:32.427770
#7 22.81 Preparing to unpack .../28-libquadmath0_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 22.81 Unpacking libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 22.85 Selecting previously unselected package libgcc-12-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 22.86 Preparing to unpack .../29-libgcc-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 22.86 Unpacking libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 23.11 Selecting previously unselected package gcc-12.
2025-Nov-24 17:06:32.427770
#7 23.11 Preparing to unpack .../30-gcc-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 23.12 Unpacking gcc-12 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 24.07 Selecting previously unselected package gcc.
2025-Nov-24 17:06:32.427770
#7 24.08 Preparing to unpack .../31-gcc_4%3a12.2.0-3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.08 Unpacking gcc (4:12.2.0-3) ...
2025-Nov-24 17:06:32.427770
#7 24.11 Selecting previously unselected package libc-dev-bin.
2025-Nov-24 17:06:32.427770
#7 24.12 Preparing to unpack .../32-libc-dev-bin_2.36-9+deb12u13_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.12 Unpacking libc-dev-bin (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 24.16 Selecting previously unselected package linux-libc-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 24.16 Preparing to unpack .../33-linux-libc-dev_6.1.158-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.16 Unpacking linux-libc-dev:amd64 (6.1.158-1) ...
2025-Nov-24 17:06:32.427770
#7 24.42 Selecting previously unselected package libcrypt-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 24.42 Preparing to unpack .../34-libcrypt-dev_1%3a4.4.33-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.43 Unpacking libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Nov-24 17:06:32.427770
#7 24.46 Selecting previously unselected package libtirpc-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 24.47 Preparing to unpack .../35-libtirpc-dev_1.3.3+ds-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.47 Unpacking libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Nov-24 17:06:32.427770
#7 24.52 Selecting previously unselected package libnsl-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 24.52 Preparing to unpack .../36-libnsl-dev_1.3.0-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.53 Unpacking libnsl-dev:amd64 (1.3.0-2) ...
2025-Nov-24 17:06:32.427770
#7 24.57 Selecting previously unselected package rpcsvc-proto.
2025-Nov-24 17:06:32.427770
#7 24.57 Preparing to unpack .../37-rpcsvc-proto_1.4.3-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.57 Unpacking rpcsvc-proto (1.4.3-1) ...
2025-Nov-24 17:06:32.427770
#7 24.62 Selecting previously unselected package libc6-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 24.62 Preparing to unpack .../38-libc6-dev_2.36-9+deb12u13_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.62 Unpacking libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 24.86 Selecting previously unselected package libstdc++-12-dev:amd64.
2025-Nov-24 17:06:32.427770
#7 24.86 Preparing to unpack .../39-libstdc++-12-dev_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 24.86 Unpacking libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 25.12 Selecting previously unselected package g++-12.
2025-Nov-24 17:06:32.427770
#7 25.13 Preparing to unpack .../40-g++-12_12.2.0-14+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 25.13 Unpacking g++-12 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 25.99 Selecting previously unselected package g++.
2025-Nov-24 17:06:32.427770
#7 25.99 Preparing to unpack .../41-g++_4%3a12.2.0-3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 25.99 Unpacking g++ (4:12.2.0-3) ...
2025-Nov-24 17:06:32.427770
#7 26.03 Selecting previously unselected package libabsl20220623:amd64.
2025-Nov-24 17:06:32.427770
#7 26.03 Preparing to unpack .../42-libabsl20220623_20220623.1-1+deb12u2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.03 Unpacking libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 26.12 Selecting previously unselected package libaom3:amd64.
2025-Nov-24 17:06:32.427770
#7 26.12 Preparing to unpack .../43-libaom3_3.6.0-1+deb12u2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.13 Unpacking libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 26.35 Selecting previously unselected package libdav1d6:amd64.
2025-Nov-24 17:06:32.427770
#7 26.35 Preparing to unpack .../44-libdav1d6_1.0.0-2+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.35 Unpacking libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 26.43 Selecting previously unselected package libgav1-1:amd64.
2025-Nov-24 17:06:32.427770
#7 26.43 Preparing to unpack .../45-libgav1-1_0.18.0-1+b1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.44 Unpacking libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 26.50 Selecting previously unselected package librav1e0:amd64.
2025-Nov-24 17:06:32.427770
#7 26.51 Preparing to unpack .../46-librav1e0_0.5.1-6_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.51 Unpacking librav1e0:amd64 (0.5.1-6) ...
2025-Nov-24 17:06:32.427770
#7 26.63 Selecting previously unselected package libsvtav1enc1:amd64.
2025-Nov-24 17:06:32.427770
#7 26.63 Preparing to unpack .../47-libsvtav1enc1_1.4.1+dfsg-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.63 Unpacking libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Nov-24 17:06:32.427770
#7 26.88 Selecting previously unselected package libjpeg62-turbo:amd64.
2025-Nov-24 17:06:32.427770
#7 26.88 Preparing to unpack .../48-libjpeg62-turbo_1%3a2.1.5-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.89 Unpacking libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Nov-24 17:06:32.427770
#7 26.94 Selecting previously unselected package libyuv0:amd64.
2025-Nov-24 17:06:32.427770
#7 26.95 Preparing to unpack .../49-libyuv0_0.0~git20230123.b2528b0-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 26.95 Unpacking libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Nov-24 17:06:32.427770
#7 27.01 Selecting previously unselected package libavif15:amd64.
2025-Nov-24 17:06:32.427770
#7 27.01 Preparing to unpack .../50-libavif15_0.11.1-1+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.01 Unpacking libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 27.06 Selecting previously unselected package libbrotli1:amd64.
2025-Nov-24 17:06:32.427770
#7 27.06 Preparing to unpack .../51-libbrotli1_1.0.9-2+b6_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.07 Unpacking libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Nov-24 17:06:32.427770
#7 27.13 Selecting previously unselected package libbsd0:amd64.
2025-Nov-24 17:06:32.427770
#7 27.14 Preparing to unpack .../52-libbsd0_0.11.7-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.14 Unpacking libbsd0:amd64 (0.11.7-2) ...
2025-Nov-24 17:06:32.427770
#7 27.18 Selecting previously unselected package libpng16-16:amd64.
2025-Nov-24 17:06:32.427770
#7 27.19 Preparing to unpack .../53-libpng16-16_1.6.39-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.19 Unpacking libpng16-16:amd64 (1.6.39-2) ...
2025-Nov-24 17:06:32.427770
#7 27.24 Selecting previously unselected package libfreetype6:amd64.
2025-Nov-24 17:06:32.427770
#7 27.24 Preparing to unpack .../54-libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.25 Unpacking libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 27.32 Selecting previously unselected package libfontconfig1:amd64.
2025-Nov-24 17:06:32.427770
#7 27.32 Preparing to unpack .../55-libfontconfig1_2.14.1-4_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.32 Unpacking libfontconfig1:amd64 (2.14.1-4) ...
2025-Nov-24 17:06:32.427770
#7 27.38 Selecting previously unselected package libde265-0:amd64.
2025-Nov-24 17:06:32.427770
#7 27.38 Preparing to unpack .../56-libde265-0_1.0.11-1+deb12u2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.38 Unpacking libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 27.44 Selecting previously unselected package libnuma1:amd64.
2025-Nov-24 17:06:32.427770
#7 27.44 Preparing to unpack .../57-libnuma1_2.0.16-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.44 Unpacking libnuma1:amd64 (2.0.16-1) ...
2025-Nov-24 17:06:32.427770
#7 27.48 Selecting previously unselected package libx265-199:amd64.
2025-Nov-24 17:06:32.427770
#7 27.48 Preparing to unpack .../58-libx265-199_3.5-2+b1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.48 Unpacking libx265-199:amd64 (3.5-2+b1) ...
2025-Nov-24 17:06:32.427770
#7 27.67 Selecting previously unselected package libheif1:amd64.
2025-Nov-24 17:06:32.427770
#7 27.67 Preparing to unpack .../59-libheif1_1.15.1-1+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.68 Unpacking libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 27.74 Selecting previously unselected package libdeflate0:amd64.
2025-Nov-24 17:06:32.427770
#7 27.74 Preparing to unpack .../60-libdeflate0_1.14-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.74 Unpacking libdeflate0:amd64 (1.14-1) ...
2025-Nov-24 17:06:32.427770
#7 27.78 Selecting previously unselected package libjbig0:amd64.
2025-Nov-24 17:06:32.427770
#7 27.78 Preparing to unpack .../61-libjbig0_2.1-6.1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.79 Unpacking libjbig0:amd64 (2.1-6.1) ...
2025-Nov-24 17:06:32.427770
#7 27.82 Selecting previously unselected package liblerc4:amd64.
2025-Nov-24 17:06:32.427770
#7 27.83 Preparing to unpack .../62-liblerc4_4.0.0+ds-2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.83 Unpacking liblerc4:amd64 (4.0.0+ds-2) ...
2025-Nov-24 17:06:32.427770
#7 27.88 Selecting previously unselected package libwebp7:amd64.
2025-Nov-24 17:06:32.427770
#7 27.88 Preparing to unpack .../63-libwebp7_1.2.4-0.2+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.89 Unpacking libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 27.95 Selecting previously unselected package libtiff6:amd64.
2025-Nov-24 17:06:32.427770
#7 27.95 Preparing to unpack .../64-libtiff6_4.5.0-6+deb12u3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 27.95 Unpacking libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Nov-24 17:06:32.427770
#7 28.01 Selecting previously unselected package libxau6:amd64.
2025-Nov-24 17:06:32.427770
#7 28.01 Preparing to unpack .../65-libxau6_1%3a1.0.9-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.01 Unpacking libxau6:amd64 (1:1.0.9-1) ...
2025-Nov-24 17:06:32.427770
#7 28.04 Selecting previously unselected package libxdmcp6:amd64.
2025-Nov-24 17:06:32.427770
#7 28.04 Preparing to unpack .../66-libxdmcp6_1%3a1.1.2-3_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.05 Unpacking libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Nov-24 17:06:32.427770
#7 28.08 Selecting previously unselected package libxcb1:amd64.
2025-Nov-24 17:06:32.427770
#7 28.08 Preparing to unpack .../67-libxcb1_1.15-1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.09 Unpacking libxcb1:amd64 (1.15-1) ...
2025-Nov-24 17:06:32.427770
#7 28.12 Selecting previously unselected package libx11-data.
2025-Nov-24 17:06:32.427770
#7 28.12 Preparing to unpack .../68-libx11-data_2%3a1.8.4-2+deb12u2_all.deb ...
2025-Nov-24 17:06:32.427770
#7 28.13 Unpacking libx11-data (2:1.8.4-2+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 28.22 Selecting previously unselected package libx11-6:amd64.
2025-Nov-24 17:06:32.427770
#7 28.22 Preparing to unpack .../69-libx11-6_2%3a1.8.4-2+deb12u2_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.22 Unpacking libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 28.32 Selecting previously unselected package libxpm4:amd64.
2025-Nov-24 17:06:32.427770
#7 28.32 Preparing to unpack .../70-libxpm4_1%3a3.5.12-1.1+deb12u1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.33 Unpacking libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 28.37 Selecting previously unselected package libgd3:amd64.
2025-Nov-24 17:06:32.427770
#7 28.38 Preparing to unpack .../71-libgd3_2.3.3-9_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.38 Unpacking libgd3:amd64 (2.3.3-9) ...
2025-Nov-24 17:06:32.427770
#7 28.42 Selecting previously unselected package libc-devtools.
2025-Nov-24 17:06:32.427770
#7 28.42 Preparing to unpack .../72-libc-devtools_2.36-9+deb12u13_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.42 Unpacking libc-devtools (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 28.46 Selecting previously unselected package libgpm2:amd64.
2025-Nov-24 17:06:32.427770
#7 28.47 Preparing to unpack .../73-libgpm2_1.20.7-10+b1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.47 Unpacking libgpm2:amd64 (1.20.7-10+b1) ...
2025-Nov-24 17:06:32.427770
#7 28.50 Selecting previously unselected package make.
2025-Nov-24 17:06:32.427770
#7 28.50 Preparing to unpack .../74-make_4.3-4.1_amd64.deb ...
2025-Nov-24 17:06:32.427770
#7 28.51 Unpacking make (4.3-4.1) ...
2025-Nov-24 17:06:32.427770
#7 28.59 Selecting previously unselected package manpages-dev.
2025-Nov-24 17:06:32.427770
#7 28.59 Preparing to unpack .../75-manpages-dev_6.03-2_all.deb ...
2025-Nov-24 17:06:32.427770
#7 28.59 Unpacking manpages-dev (6.03-2) ...
2025-Nov-24 17:06:32.427770
#7 28.90 Setting up media-types (10.0.0) ...
2025-Nov-24 17:06:32.427770
#7 28.91 Setting up libaom3:amd64 (3.6.0-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 28.92 Setting up libabsl20220623:amd64 (20220623.1-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 28.93 Setting up libxau6:amd64 (1:1.0.9-1) ...
2025-Nov-24 17:06:32.427770
#7 28.94 Setting up libkeyutils1:amd64 (1.6.3-2) ...
2025-Nov-24 17:06:32.427770
#7 28.95 Setting up libgpm2:amd64 (1.20.7-10+b1) ...
2025-Nov-24 17:06:32.427770
#7 28.96 Setting up liblerc4:amd64 (4.0.0+ds-2) ...
2025-Nov-24 17:06:32.427770
#7 28.96 Setting up manpages (6.03-2) ...
2025-Nov-24 17:06:32.427770
#7 28.97 Setting up libtirpc-common (1.3.3+ds-1) ...
2025-Nov-24 17:06:32.427770
#7 28.98 Setting up libbrotli1:amd64 (1.0.9-2+b6) ...
2025-Nov-24 17:06:32.427770
#7 28.99 Setting up libsqlite3-0:amd64 (3.40.1-2+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 29.00 Setting up binutils-common:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 29.01 Setting up libdeflate0:amd64 (1.14-1) ...
2025-Nov-24 17:06:32.427770
#7 29.01 Setting up linux-libc-dev:amd64 (6.1.158-1) ...
2025-Nov-24 17:06:32.427770
#7 29.02 Setting up libctf-nobfd0:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 29.02 Setting up krb5-locales (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 29.03 Setting up libsvtav1enc1:amd64 (1.4.1+dfsg-1) ...
2025-Nov-24 17:06:32.427770
#7 29.04 Setting up libgomp1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.05 Setting up libjbig0:amd64 (2.1-6.1) ...
2025-Nov-24 17:06:32.427770
#7 29.06 Setting up librav1e0:amd64 (0.5.1-6) ...
2025-Nov-24 17:06:32.427770
#7 29.07 Setting up libjansson4:amd64 (2.14-2) ...
2025-Nov-24 17:06:32.427770
#7 29.07 Setting up libkrb5support0:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 29.08 Setting up rpcsvc-proto (1.4.3-1) ...
2025-Nov-24 17:06:32.427770
#7 29.09 Setting up libjpeg62-turbo:amd64 (1:2.1.5-2) ...
2025-Nov-24 17:06:32.427770
#7 29.10 Setting up libx11-data (2:1.8.4-2+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 29.11 Setting up make (4.3-4.1) ...
2025-Nov-24 17:06:32.427770
#7 29.12 Setting up libmpfr6:amd64 (4.2.0-1) ...
2025-Nov-24 17:06:32.427770
#7 29.13 Setting up libquadmath0:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.14 Setting up libpng16-16:amd64 (1.6.39-2) ...
2025-Nov-24 17:06:32.427770
#7 29.15 Setting up libmpc3:amd64 (1.3.1-1) ...
2025-Nov-24 17:06:32.427770
#7 29.16 Setting up libatomic1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.16 Setting up fonts-dejavu-core (2.37-6) ...
2025-Nov-24 17:06:32.427770
#7 29.20 Setting up libgav1-1:amd64 (0.18.0-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 29.21 Setting up libncursesw6:amd64 (6.4-4) ...
2025-Nov-24 17:06:32.427770
#7 29.22 Setting up libk5crypto3:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 29.22 Setting up libdav1d6:amd64 (1.0.0-2+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.23 Setting up libwebp7:amd64 (1.2.4-0.2+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.24 Setting up libubsan1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.25 Setting up libnuma1:amd64 (2.0.16-1) ...
2025-Nov-24 17:06:32.427770
#7 29.26 Setting up libcrypt-dev:amd64 (1:4.4.33-2) ...
2025-Nov-24 17:06:32.427770
#7 29.29 Setting up libtiff6:amd64 (4.5.0-6+deb12u3) ...
2025-Nov-24 17:06:32.427770
#7 29.30 Setting up libasan8:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.30 Setting up libkrb5-3:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 29.31 Setting up libtsan2:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.31 Setting up libbinutils:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 29.32 Setting up libisl23:amd64 (0.25-1.1) ...
2025-Nov-24 17:06:32.427770
#7 29.33 Setting up libde265-0:amd64 (1.0.11-1+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 29.34 Setting up libc-dev-bin (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 29.35 Setting up openssl (3.0.17-1~deb12u3) ...
2025-Nov-24 17:06:32.427770
#7 29.36 Setting up libbsd0:amd64 (0.11.7-2) ...
2025-Nov-24 17:06:32.427770
#7 29.38 Setting up libyuv0:amd64 (0.0~git20230123.b2528b0-1) ...
2025-Nov-24 17:06:32.427770
#7 29.39 Setting up readline-common (8.2-1.3) ...
2025-Nov-24 17:06:32.427770
#7 29.41 Setting up libcc1-0:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.41 Setting up liblsan0:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.42 Setting up libitm1:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.43 Setting up libctf0:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 29.43 Setting up manpages-dev (6.03-2) ...
2025-Nov-24 17:06:32.427770
#7 29.44 Setting up libxdmcp6:amd64 (1:1.1.2-3) ...
2025-Nov-24 17:06:32.427770
#7 29.45 Setting up cpp-12 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.46 Setting up libxcb1:amd64 (1.15-1) ...
2025-Nov-24 17:06:32.427770
#7 29.47 Setting up libavif15:amd64 (0.11.1-1+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 29.48 Setting up fontconfig-config (2.14.1-4) ...
2025-Nov-24 17:06:32.427770
#7 29.61 debconf: unable to initialize frontend: Dialog
2025-Nov-24 17:06:32.427770
#7 29.61 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Nov-24 17:06:32.427770
#7 29.61 debconf: falling back to frontend: Readline
2025-Nov-24 17:06:32.427770
#7 29.62 debconf: unable to initialize frontend: Readline
2025-Nov-24 17:06:32.427770
#7 29.62 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Nov-24 17:06:32.427770
#7 29.62 debconf: falling back to frontend: Teletype
2025-Nov-24 17:06:32.427770
#7 29.90 Setting up libreadline8:amd64 (8.2-1.3) ...
2025-Nov-24 17:06:32.427770
#7 29.91 Setting up ca-certificates (20230311+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 30.03 debconf: unable to initialize frontend: Dialog
2025-Nov-24 17:06:32.427770
#7 30.03 debconf: (TERM is not set, so the dialog frontend is not usable.)
2025-Nov-24 17:06:32.427770
#7 30.03 debconf: falling back to frontend: Readline
2025-Nov-24 17:06:32.427770
#7 30.03 debconf: unable to initialize frontend: Readline
2025-Nov-24 17:06:32.427770
#7 30.03 debconf: (Can't locate Term/ReadLine.pm in @INC (you may need to install the Term::ReadLine module) (@INC contains: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.36.0 /usr/local/share/perl/5.36.0 /usr/lib/x86_64-linux-gnu/perl5/5.36 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.36 /usr/share/perl/5.36 /usr/local/lib/site_perl) at /usr/share/perl5/Debconf/FrontEnd/Readline.pm line 7.)
2025-Nov-24 17:06:32.427770
#7 30.03 debconf: falling back to frontend: Teletype
2025-Nov-24 17:06:32.427770
#7 30.78 Updating certificates in /etc/ssl/certs...
2025-Nov-24 17:06:32.427770
#7 31.98 142 added, 0 removed; done.
2025-Nov-24 17:06:32.427770
#7 32.01 Setting up libgprofng0:amd64 (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 32.02 Setting up libfreetype6:amd64 (2.12.1+dfsg-5+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 32.03 Setting up libgcc-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 32.03 Setting up libgssapi-krb5-2:amd64 (1.20.1-2+deb12u4) ...
2025-Nov-24 17:06:32.427770
#7 32.04 Setting up libx265-199:amd64 (3.5-2+b1) ...
2025-Nov-24 17:06:32.427770
#7 32.05 Setting up cpp (4:12.2.0-3) ...
2025-Nov-24 17:06:32.427770
#7 32.06 Setting up libx11-6:amd64 (2:1.8.4-2+deb12u2) ...
2025-Nov-24 17:06:32.427770
#7 32.07 Setting up libfontconfig1:amd64 (2.14.1-4) ...
2025-Nov-24 17:06:32.427770
#7 32.07 Setting up binutils-x86-64-linux-gnu (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 32.08 Setting up libtirpc3:amd64 (1.3.3+ds-1) ...
2025-Nov-24 17:06:32.427770
#7 32.09 Setting up libxpm4:amd64 (1:3.5.12-1.1+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 32.09 Setting up libheif1:amd64 (1.15.1-1+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 32.10 Setting up binutils (2.40-2) ...
2025-Nov-24 17:06:32.427770
#7 32.11 Setting up libtirpc-dev:amd64 (1.3.3+ds-1) ...
2025-Nov-24 17:06:32.427770
#7 32.13 Setting up gcc-12 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 32.14 Setting up libgd3:amd64 (2.3.3-9) ...
2025-Nov-24 17:06:32.427770
#7 32.14 Setting up libnsl2:amd64 (1.3.0-2) ...
2025-Nov-24 17:06:32.427770
#7 32.15 Setting up libc-devtools (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 32.15 Setting up libpython3.11-stdlib:amd64 (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 32.16 Setting up gcc (4:12.2.0-3) ...
2025-Nov-24 17:06:32.427770
#7 32.18 Setting up libnsl-dev:amd64 (1.3.0-2) ...
2025-Nov-24 17:06:32.427770
#7 32.18 Setting up libc6-dev:amd64 (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 32.19 Setting up libpython3-stdlib:amd64 (3.11.2-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 32.21 Setting up python3.11 (3.11.2-6+deb12u6) ...
2025-Nov-24 17:06:32.427770
#7 33.41 Setting up libstdc++-12-dev:amd64 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 33.42 Setting up python3 (3.11.2-1+b1) ...
2025-Nov-24 17:06:32.427770
#7 33.43 running python rtupdate hooks for python3.11...
2025-Nov-24 17:06:32.427770
#7 33.43 running python post-rtupdate hooks for python3.11...
2025-Nov-24 17:06:32.427770
#7 33.57 Setting up g++-12 (12.2.0-14+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 33.58 Setting up g++ (4:12.2.0-3) ...
2025-Nov-24 17:06:32.427770
#7 33.58 update-alternatives: using /usr/bin/g++ to provide /usr/bin/c++ (c++) in auto mode
2025-Nov-24 17:06:32.427770
#7 33.59 Processing triggers for libc-bin (2.36-9+deb12u13) ...
2025-Nov-24 17:06:32.427770
#7 33.61 Processing triggers for ca-certificates (20230311+deb12u1) ...
2025-Nov-24 17:06:32.427770
#7 33.62 Updating certificates in /etc/ssl/certs...
2025-Nov-24 17:06:32.427770
#7 34.55 0 added, 0 removed; done.
2025-Nov-24 17:06:32.427770
#7 34.55 Running hooks in /etc/ca-certificates/update.d...
2025-Nov-24 17:06:32.427770
#7 34.56 done.
2025-Nov-24 17:06:32.427770
#7 DONE 34.8s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#8 [ 4/11] COPY package*.json ./
2025-Nov-24 17:06:32.427770
#8 DONE 0.0s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#9 [ 5/11] COPY apps/frontend/package*.json ./apps/frontend/
2025-Nov-24 17:06:32.427770
#9 DONE 0.0s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#10 [ 6/11] COPY apps/backend/package*.json ./apps/backend/
2025-Nov-24 17:06:32.427770
#10 DONE 0.0s
2025-Nov-24 17:06:32.427770
2025-Nov-24 17:06:32.427770
#11 [ 7/11] RUN npm ci --include=dev
2025-Nov-24 17:06:32.427770
#11 8.363 npm error code EUSAGE
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: socket.io-client@4.8.1 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: @socket.io/component-emitter@3.1.2 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: debug@4.3.7 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: engine.io-client@6.6.3 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: socket.io-parser@4.2.4 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: debug@4.3.7 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: engine.io-parser@5.2.3 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: ws@8.17.1 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: xmlhttprequest-ssl@2.1.2 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Missing: debug@4.3.7 from lock file
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Clean install a project
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Usage:
2025-Nov-24 17:06:32.427770
#11 8.363 npm error npm ci
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Options:
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [--install-strategy <hoisted|nested|shallow|linked>] [--legacy-bundling]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [--global-style] [--omit <dev|optional|peer> [--omit <dev|optional|peer> ...]]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [--include <prod|dev|optional|peer> [--include <prod|dev|optional|peer> ...]]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [--strict-peer-deps] [--foreground-scripts] [--ignore-scripts] [--no-audit]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [--no-bin-links] [--no-fund] [--dry-run]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [-w|--workspace <workspace-name> [-w|--workspace <workspace-name> ...]]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error [-ws|--workspaces] [--include-workspace-root] [--install-links]
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error aliases: clean-install, ic, install-clean, isntall-clean
2025-Nov-24 17:06:32.427770
#11 8.363 npm error
2025-Nov-24 17:06:32.427770
#11 8.363 npm error Run "npm help ci" for more info
2025-Nov-24 17:06:32.427770
#11 8.365 npm notice
2025-Nov-24 17:06:32.427770
#11 8.365 npm notice New major version of npm available! 10.9.4 -> 11.6.3
2025-Nov-24 17:06:32.427770
#11 8.365 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.3
2025-Nov-24 17:06:32.427770
#11 8.365 npm notice To update run: npm install -g npm@11.6.3
2025-Nov-24 17:06:32.427770
#11 8.365 npm notice
2025-Nov-24 17:06:32.427770
#11 8.365 npm error A complete log of this run can be found in: /root/.npm/_logs/2025-11-24T17_06_24_011Z-debug-0.log
2025-Nov-24 17:06:32.427770
#11 ERROR: process "/bin/sh -c npm ci --include=dev" did not complete successfully: exit code: 1
2025-Nov-24 17:06:32.427770
------
2025-Nov-24 17:06:32.427770
> [ 7/11] RUN npm ci --include=dev:
2025-Nov-24 17:06:32.427770
8.363 npm error
2025-Nov-24 17:06:32.427770
8.363 npm error aliases: clean-install, ic, install-clean, isntall-clean
2025-Nov-24 17:06:32.427770
8.363 npm error
2025-Nov-24 17:06:32.427770
8.363 npm error Run "npm help ci" for more info
2025-Nov-24 17:06:32.427770
8.365 npm notice
2025-Nov-24 17:06:32.427770
8.365 npm notice New major version of npm available! 10.9.4 -> 11.6.3
2025-Nov-24 17:06:32.427770
8.365 npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.6.3
2025-Nov-24 17:06:32.427770
8.365 npm notice To update run: npm install -g npm@11.6.3
2025-Nov-24 17:06:32.427770
8.365 npm notice
2025-Nov-24 17:06:32.427770
8.365 npm error A complete log of this run can be found in: /root/.npm/_logs/2025-11-24T17_06_24_011Z-debug-0.log
2025-Nov-24 17:06:32.427770
------
2025-Nov-24 17:06:32.427770
Dockerfile:41
2025-Nov-24 17:06:32.427770
--------------------
2025-Nov-24 17:06:32.427770
39 |     # Install all dependencies including devDependencies (needed for build)
2025-Nov-24 17:06:32.427770
40 |     # Don't set NODE_ENV=production before npm ci, it skips devDependencies
2025-Nov-24 17:06:32.427770
41 | >>> RUN npm ci --include=dev
2025-Nov-24 17:06:32.427770
42 |
2025-Nov-24 17:06:32.427770
43 |     # Copy application code
2025-Nov-24 17:06:32.427770
--------------------
2025-Nov-24 17:06:32.427770
ERROR: failed to build: failed to solve: process "/bin/sh -c npm ci --include=dev" did not complete successfully: exit code: 1
2025-Nov-24 17:06:32.427770
exit status 1
2025-Nov-24 17:06:32.445762
Deployment failed. Removing the new version of your application.
2025-Nov-24 17:06:34.841152
Gracefully shutting down build container: zcgw804w4wg4gc4ogwk84s0w