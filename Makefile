.PHONY: setup test notebooks docs app-data app-build all

setup:
	pip install -r requirements.txt -r requirements-dev.txt

test:
	python -m pytest -q tests

notebooks:
	for n in 01_acquisition_quality 02_eda_sampling 03_baseline_evaluation 04_extensions 05_pattern_validation 06_model_comparison; do \
	  jupyter nbconvert --to notebook --execute --inplace notebooks/$$n.ipynb || exit 1; done

docs:
	python tools/update_docs.py

app-data:
	python app/scripts/refresh_app.py

app-build:
	cd app && npm install && npm run build && npm run smoke

all: test notebooks docs app-data app-build
