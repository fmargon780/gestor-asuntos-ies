#!/usr/bin/env bash
# Fila 962 (docs/962-PUBLICACION-SIN-FICHEROS-VACIOS.md): comprueba que cada fichero de la copia que se publica llega entero a la dirección.
# Uso: comprobar-ficheros-servidos.sh <carpeta de la copia> <dirección base, sin barra final>
# Pide cada fichero (con ?v=<aleatorio>) y compara los bytes servidos con los de la copia; en paralelo. Dice cuántos ha comprobado;
# sale con 1 y la lista si alguno llega vacío o con otra longitud. Los ficheros de 0 bytes en la copia no se piden (no deben llegar con nada).
set -u
carpeta="$1"; base="${2%/}"
comprobar() {
  f="$1"; esperado=$(stat -c %s "$carpeta/$f")
  servido=$(curl -s --max-time 40 -o /dev/null -w '%{http_code} %{size_download}' "$base/$f?v=$RANDOM$RANDOM" || echo "000 0")
  codigo=${servido% *}; bytes=${servido#* }
  if [ "$codigo" != "200" ] || [ "$bytes" != "$esperado" ]; then echo "MAL $f: sirve $bytes bytes (HTTP $codigo), debía servir $esperado"; fi
}
export -f comprobar; export carpeta base
lista=$(cd "$carpeta" && find . -type f -size +0 ! -name '.nojekyll' | sed 's|^\./||' | sort)
total=$(printf '%s\n' "$lista" | grep -c .)
malos=$(printf '%s\n' "$lista" | xargs -P 16 -I{} bash -c 'comprobar "$@"' _ {})
echo "Comprobados $total ficheros."
if [ -n "$malos" ]; then printf '%s\n' "$malos"; exit 1; fi
