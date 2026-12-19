-- Esquema inicial: o mesmo que o Hibernate gerava com ddl-auto=update.
-- Bancos que já existiam antes do Flyway são marcados como estando nesta versão (baseline) e pulam este script.

create table user (
    id       int not null auto_increment,
    name     varchar(255),
    email    varchar(255),
    password varchar(255),
    role     varchar(255),
    bio      varchar(1000),
    primary key (id),
    constraint uk_user_email unique (email)
);

create table board (
    id          int not null auto_increment,
    title       varchar(255),
    description varchar(1000),
    color       varchar(255),
    created_at  datetime(6),
    user_id     int not null,
    primary key (id),
    constraint fk_board_user foreign key (user_id) references user (id)
);

create table board_column (
    id       int not null auto_increment,
    title    varchar(255),
    position int,
    board_id int not null,
    primary key (id),
    constraint fk_board_column_board foreign key (board_id) references board (id)
);

create table card (
    id              int not null auto_increment,
    title           varchar(255),
    description     varchar(2000),
    tag             varchar(255),
    checkbox        bit,
    position        int,
    board_column_id int not null,
    primary key (id),
    constraint fk_card_board_column foreign key (board_column_id) references board_column (id)
);
