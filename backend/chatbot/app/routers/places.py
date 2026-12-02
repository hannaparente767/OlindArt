from fastapi import APIRouter, HTTPException

from app.services import places as places_service

router = APIRouter(prefix="/api")


@router.get("/places")
def listar_locais():
    return places_service.listar_locais()


@router.get("/places/{slug}")
def detalhar_local(slug: str):
    local = places_service.buscar_local(slug)
    if local is None:
        raise HTTPException(status_code=404, detail="Local não encontrado.")
    return local