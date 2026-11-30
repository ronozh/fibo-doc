#!/usr/bin/env bash
# Fetch the exact FIBO release and the OMG Commons ontologies it imports into src/.
set -euo pipefail
cd "$(dirname "$0")"
TAG=master_2026Q3
COMMIT=2d73435a4419b66b7c9f44cb9763e35fe8ac7890
mkdir -p src
if [ ! -d src/fibo ]; then
  git clone --depth 1 --branch "$TAG" https://github.com/edmcouncil/fibo src/fibo
fi
test "$(git -C src/fibo rev-parse HEAD)" = "$COMMIT" || { echo "unexpected FIBO commit"; exit 1; }
mkdir -p src/commons
for m in AnnotationVocabulary BusinessAuthorizations Classifiers CodesAndCodeSets Collections ContextualDesignators \
         ContextualIdentifiers DatesAndTimes Designators Documents Identifiers Locations Organizations PartiesAndSituations \
         QuantitiesAndUnits RegistrationAuthorities RegulatoryAgencies RolesAndCompositions SitesAndFacilities TextDatatype; do
  [ -s "src/commons/$m.rdf" ] || curl -sSL -H 'Accept: application/rdf+xml' -o "src/commons/$m.rdf" "https://www.omg.org/spec/Commons/$m/"
done
mkdir -p src/lcc
for m in CountryRepresentation ISO3166-1-CountryCodes; do
  [ -s "src/lcc/$m.rdf" ] || curl -sSL -H 'Accept: application/rdf+xml' -o "src/lcc/$m.rdf" "https://www.omg.org/spec/LCC/Countries/$m/"
done
echo "sources ready"
