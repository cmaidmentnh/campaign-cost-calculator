/* The background map for Leaflet pages: OpenFreeMap, free and without a key.
   basemap(map)                        light, with place names
   basemap(map, {names: false})        light, no place names
   basemap(map, {style: 'dark'})       dark
   If it can't load, the page's own shapes and pins still show. */
(function () {
    var NEEDS = [
        ['https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js', 'sha384-SYKAG6cglRMN0RVvhNeBY0r3FYKNOJtznwA0v7B5Vp9tr31xAHsZC0DqkQ/pZDmj'],
        ['https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js', 'sha384-4CB9Vtol9LN6lGgBCvmPLbUEZwilrqIvPieSRurgAXAB7FVJaLS9n8WyAIA5wjQ+']
    ];
    var ready;

    function script(need) {
        return new Promise(function (ok, bad) {
            var s = document.createElement('script');
            s.src = need[0]; s.integrity = need[1]; s.crossOrigin = 'anonymous';
            s.onload = ok; s.onerror = bad;
            document.head.appendChild(s);
        });
    }

    function load() {
        var css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
        document.head.appendChild(css);
        return script(NEEDS[0]).then(function () { return script(NEEDS[1]); });
    }

    window.basemap = function (map, options) {
        options = options || {};
        map.setMaxZoom(options.maxZoom || 19);
        var credit = map.attributionControl || L.control.attribution({ prefix: false }).addTo(map);
        credit.addAttribution('<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> ' +
            'Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
        ready = ready || load();
        Promise.all([
            fetch('https://tiles.openfreemap.org/styles/' + (options.style || 'positron')).then(function (r) { return r.json(); }),
            ready
        ]).then(function (got) {
            var style = got[0];
            if (options.names === false) {
                style.layers = style.layers.filter(function (l) { return l.type !== 'symbol'; });
            }
            // The credit is already on the map; don't print it twice.
            Object.keys(style.sources).forEach(function (k) { style.sources[k].attribution = ''; });
            L.maplibreGL({ style: style, attributionControl: false, interactive: false }).addTo(map);
        }).catch(function (e) { console.warn('Background map did not load', e); });
    };
})();
