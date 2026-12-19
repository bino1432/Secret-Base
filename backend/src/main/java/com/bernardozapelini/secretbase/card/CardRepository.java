package com.bernardozapelini.secretbase.card;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface CardRepository extends JpaRepository<Card, Integer> {
    List<Card> findByBoardColumnBoardIdInOrderByPositionAscIdAsc(Collection<Integer> boardIds);

    List<Card> findByBoardColumnIdOrderByPositionAscIdAsc(Integer columnId);

    Optional<Card> findByIdAndBoardColumnBoardUserId(Integer id, Integer userId);

    long countByBoardColumnId(Integer columnId);

    void deleteByBoardColumnId(Integer columnId);

    void deleteByBoardColumnBoardId(Integer boardId);

    void deleteByBoardColumnBoardUserId(Integer userId);
}
