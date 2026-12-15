import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { canonicalUrl, getRouteSeo } from "../../seo/routeSeo";

function setMeta(name, content, attribute = "name") {
    let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
    if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
    }
    element.setAttribute("content", content);
}

function setCanonical(url) {
    let element = document.head.querySelector('link[rel="canonical"]');
    if (!element) {
        element = document.createElement("link");
        element.setAttribute("rel", "canonical");
        document.head.appendChild(element);
    }
    element.setAttribute("href", url);
}

function Seo() {
    const location = useLocation();

    useEffect(() => {
        const path = location.pathname === "*" ? "/404" : location.pathname;
        const seo = getRouteSeo(path);

        document.title = seo.title;
        setMeta("description", seo.description);
        setMeta("robots", seo.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");
        setMeta("og:title", seo.title, "property");
        setMeta("og:description", seo.description, "property");
        setMeta("og:url", canonicalUrl(seo.canonical || path), "property");
        setMeta("twitter:title", seo.title);
        setMeta("twitter:description", seo.description);
        setCanonical(canonicalUrl(seo.canonical || path));
    }, [location.pathname]);

    return null;
}

export default Seo;
