package com.bernardozapelini.secretbase.column;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BoardColumnRepository extends JpaRepository<BoardColumn, Integer> {
    List<BoardColumn> findByBoardIdInOrderByPositionAscIdAsc(Collection<Integer> boardIds);

    List<BoardColumn> findByBoardIdOrderByPositionAscIdAsc(Integer boardId);

    Optional<BoardColumn> findByIdAndBoardUserId(Integer id, Integer userId);

    long countByBoardId(Integer boardId);

    void deleteByBoardId(Integer boardId);

    void deleteByBoardUserId(Integer userId);
}
