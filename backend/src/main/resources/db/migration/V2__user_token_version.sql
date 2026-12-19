-- Versão dos tokens do usuário: trocar a senha incrementa este número e invalida os tokens antigos.
alter table user add column token_version int not null default 0;
