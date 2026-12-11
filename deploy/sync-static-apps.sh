#!/usr/bin/env bash
set -euo pipefail

export GIT_TERMINAL_PROMPT=0
root=/var/www/pli-static
hub=$(cd "$(dirname "$0")/.." && pwd)
mode=${1:-all}
if (( $# > 1 )); then
    echo "Uso: $0 [all|<slug>|--activate]" >&2
    exit 2
fi

case $mode in
    --activate|all|infosiga|acidentes-der|densidade-malha|calculadora-aderencia|ahp|apoio-decisao) ;;
    *) echo "Aplicacao desconhecida: $mode" >&2; exit 2 ;;
esac
sudo install -d -m 0755 -o "$(id -u)" -g "$(id -g)" "$root" "$root/.releases"
exec 9>"$root/.deploy.lock"
flock -x 9

if [[ $mode == --activate ]]; then
    target=/etc/nginx/snippets/github-pages-apps-subpath.conf
    for slug in infosiga acidentes-der densidade-malha calculadora-aderencia ahp; do
        [[ -d "$root/$slug" ]] || { echo "Release ausente: $slug" >&2; exit 1; }
    done
    active_config=$(sudo nginx -T 2>&1)
    [[ $active_config == *"# configuration file $target:"* ]] || {
        echo "Snippet ativo do Nginx nao encontrado: $target" >&2
        exit 1
    }
    backup=$(mktemp)
    trap 'rm -f -- "$backup"' EXIT
    sudo cp "$target" "$backup"
    sudo install -m 0644 "$hub/deploy/github-pages-apps-subpath.conf" "$target"
    if ! sudo nginx -t || ! sudo systemctl reload nginx; then
        sudo install -m 0644 "$backup" "$target"
        sudo nginx -t && sudo systemctl reload nginx
        echo "Restaurada a configuracao anterior do Nginx" >&2
        exit 1
    fi
    exit 0
fi

tmp=$(mktemp -d "$root/.deploy.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT

publish() {
    local slug=$1 repository=$2 branch=$3 source=$4 entry=$5
    shift 5
    [[ $mode == all || $mode == "$slug" ]] || return 0
    git clone --quiet --depth 1 --single-branch --branch "$branch" \
        "https://github.com/vpcapanema/$repository.git" "$tmp/$slug-source"
    local sha spec release files
    sha=$(git -C "$tmp/$slug-source" rev-parse HEAD)
    # O release depende do commit e da lista publicada: mudar a lista gera um release novo
    spec=$(printf '%s\n' "$source" "$entry" "$@" | sha1sum | cut -c1-8)
    release="$root/.releases/$slug-$sha-$spec"
    files="$tmp/$slug-files"
    if [[ ! -d $release ]]; then
        mkdir -m 0755 "$files"
        if [[ $source == . ]]; then
            git -C "$tmp/$slug-source" archive HEAD -- "$@" | tar -xf - -C "$files"
        else
            git -C "$tmp/$slug-source" archive "HEAD:$source" | tar -xf - -C "$files"
        fi
        [[ -s "$files/$entry" ]]
        mv -T -- "$files" "$release"
    fi
    [[ -s "$release/$entry" ]]
    ln -s -- "$release" "$tmp/$slug"
    mv -Tf -- "$tmp/$slug" "$root/$slug"
    printf '%s %s\n' "$slug" "$sha"
}

publish infosiga acidentes_infosiga_analise_exploratoria main docs index.html
publish acidentes-der acidentes_der_analise_exploratoria main . index.html ':(glob)*.html' static referencias identidade-visual RELATORIO_DETALHADO.txt RESUMO_FINAL.txt dados_completos.csv
publish densidade-malha densidade_de_malha main relatorio index.html
publish calculadora-aderencia calculadora_aderencia_indicadores_2_0 master . home.html ':(glob)*.html' exemplos scripts styles templates_modelo identidade-visual
publish ahp ahp_tool_2_0 main . sigma-ahp.html ':(glob)*.html' ':(glob)*.css' ':(glob)*.csv' ':(glob)*.json' ':(glob)*.xlsx' assets img_folder js templates_modelo identidade-visual
if [[ $mode == apoio-decisao ]]; then
    publish apoio-decisao sistema_apoio_a_tomada_de_decisao main . index.html index.html style_global_reset_base.css templates
fi
