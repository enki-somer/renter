.PHONY: build-release build-apk clean

## Build signed, obfuscated Android App Bundle for Google Play submission
build-release:
	flutter build appbundle --release \
		--obfuscate \
		--split-debug-info=build/symbols/android

## Build signed, obfuscated APK (for internal sideload testing)
build-apk:
	flutter build apk --release \
		--obfuscate \
		--split-debug-info=build/symbols/android

## Build signed, obfuscated iOS archive
build-ios:
	flutter build ipa --release \
		--obfuscate \
		--split-debug-info=build/symbols/ios

clean:
	flutter clean
	rm -rf build/symbols
