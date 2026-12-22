
TMP_DIR = ./tmp
DEFAULT_OUTPUT_DIR = ./dist
OUTPUT_DIR = $(DEFAULT_OUTPUT_DIR)
PACKAGE_DIR = ./build
# Built Sass load paths. They are published, so `clean` must remove them: files
# left from an earlier build would otherwise ship in the package.
SASS_PACKAGE_DIRS = ./packages ./packages-uswds ./packages-nds
NODE_BIN = ./node_modules/.bin

start:
	$(MAKE) -j2 start-docs start-assets

start-docs:
	bundle exec jekyll serve --watch

start-assets: build-sass-packages build-fonts build-images
	npm run watch:docs

validate-gemfile-lock: Gemfile Gemfile.lock
	@echo "Validating Gemfile.lock..."
	@bundle check || (echo "Error: There are uncommitted changes after running 'bundle install'"; exit 1)

validate-package-lock: package.json package-lock.json
	@echo "Validating package-lock.json..."
	@npm install --ignore-scripts
	@(! git diff-index --quiet HEAD package-lock.json) || (echo "Error: There are uncommitted changes after running 'npm install'"; exit 1)

validate-lockfiles: validate-gemfile-lock validate-package-lock

typecheck:
	npm run typecheck

optimize-svg:
	$(NODE_BIN)/svgo --config svgo.config.js --recursive --folder src/img

optimize-assets: optimize-svg

lint-optimized-assets: optimize-assets
	@(! git diff --name-only | grep "\.svg$$") || (echo "Error: Optimize assets using 'make optimize-assets'"; exit 1)

lint: build-package lint-optimized-assets typecheck
	npm run lint

build: build-docs build-assets build-package

build-docs:
	JEKYLL_ENV=production RUBY_YJIT_ENABLE=1 bundle exec jekyll build

build-assets: build-sass-and-js build-fonts build-images

build-package: build-sass-packages
	npm run build:pkg

build-sass-and-js: build-sass-packages
	npm run build:docs
ifneq ($(OUTPUT_DIR),$(DEFAULT_OUTPUT_DIR))
	mkdir -p $(OUTPUT_DIR)/assets
	mv $(DEFAULT_OUTPUT_DIR)/assets/js $(DEFAULT_OUTPUT_DIR)/assets/css $(OUTPUT_DIR)/assets
endif

build-sass-packages: build-sass-packages-uswds build-sass-packages-nds build-sass-packages-legacy-alias

# Back-compat: `packages/` was the single published overlay root before the
# dual-build split. Keep publishing it as an alias of the legacy (uswds)
# overlay so existing `--load-path=.../packages` consumers do not break.
build-sass-packages-legacy-alias: build-sass-packages-uswds
	rm -rf packages
	cp -r packages-uswds packages

build-sass-packages-uswds:
	mkdir -p packages-uswds
	cp -r node_modules/@uswds/uswds/packages/* packages-uswds
	cp -r src/scss/packages/* packages-uswds
	rm -rf packages-uswds/tokens
	cp -r src/scss/tokens packages-uswds/tokens
	# Publish the same legacy entry and partials used by the prebuilt CSS.
	cp src/scss/styles.scss packages-uswds/_uswds.scss
	cp src/scss/_progress-layout.scss src/scss/_masked-text-toggle.scss src/scss/_password-strength-feedback.scss src/scss/_password-toggle-fallback.scss packages-uswds/
	mkdir -p packages-uswds/nds/components/layout
	cp src/scss/nds/components/layout/_stack.scss packages-uswds/nds/components/layout/
	cp src/scss/nds/_icon-assets.scss packages-uswds/nds/
	cp src/scss/nds/components/_spinner.scss packages-uswds/nds/components/
	cp src/scss/nds/components/_code-actions.scss src/scss/nds/components/_modal-scroll.scss src/scss/nds/components/_media-placeholder.scss src/scss/nds/components/_password-strength.scss packages-uswds/nds/components/

build-sass-packages-nds:
	mkdir -p packages-nds
	cp -r node_modules/@uswds/uswds/packages/* packages-nds
	cp -r src/scss/packages/* packages-nds
	cp -r src/scss/packages-nds/* packages-nds
	rm -rf packages-nds/tokens
	cp -r src/scss/tokens packages-nds/tokens
	rm -rf packages-nds/nds
	cp -r src/scss/nds packages-nds/nds
	cp src/scss/_progress-layout.scss src/scss/_masked-text-toggle.scss src/scss/_password-strength-feedback.scss src/scss/_password-toggle-fallback.scss packages-nds/

build-fonts:
	mkdir -p $(OUTPUT_DIR)/assets/fonts
	cp -r node_modules/@uswds/uswds/dist/fonts $(OUTPUT_DIR)/assets
	cp -r src/fonts $(OUTPUT_DIR)/assets

build-images:
	mkdir -p $(OUTPUT_DIR)/assets/img
	cp -r node_modules/@uswds/uswds/dist/img $(OUTPUT_DIR)/assets
	cp -r src/img $(OUTPUT_DIR)/assets
	node scripts/build-nds-icons.mjs "$(OUTPUT_DIR)/assets/img/nds-icons"

create-snapshots:
	node scripts/snapshot.js

test:
ifdef ONLY_VISUAL_REGRESSION_TEST
	node --test --experimental-strip-types test/screenshot.test.ts
else
	make build
	node --test --experimental-strip-types "test/**/*.test.ts"
endif

clean:
	rm -rf $(OUTPUT_DIR)
	rm -rf $(TMP_DIR)
	rm -rf $(PACKAGE_DIR)
	rm -rf $(SASS_PACKAGE_DIRS)

.PHONY: \
	start \
	start-docs \
	start-assets \
	validate-gemfile-lock \
	validate-package-lock \
	validate-lockfiles \
	typecheck \
	optimize-svg \
	optimize-assets \
	lint-optimized-assets \
	lint \
	build \
	build-docs \
	build-assets \
	build-package \
	build-sass-and-js \
	build-sass-packages \
	build-sass-packages-uswds \
	build-sass-packages-nds \
	build-fonts \
	build-images \
	test \
	clean
